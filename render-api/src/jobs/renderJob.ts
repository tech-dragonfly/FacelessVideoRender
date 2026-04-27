import fs from 'node:fs/promises';
import path from 'node:path';
import { RenderApiConfig } from '../config.js';
import { RenderQueue } from '../queue.js';
import { RenderRequest } from '../schema.js';
import { ensureDirectory, resolveJobOutputPath, resolveJobTempDir } from '../storage/files.js';
import { encodeVideo } from '../encoder/ffmpeg.js';
import { bindTemplateMedia } from '../renderer/mediaBindings.js';
import { captureFrames } from '../renderer/captureFrames.js';

export interface ProcessRenderJobOptions {
  id: string;
  request: RenderRequest;
  config: RenderApiConfig;
  queue: RenderQueue;
}

export async function processRenderJob({ id, request, config, queue }: ProcessRenderJobOptions): Promise<void> {
  const bound = bindTemplateMedia(request);
  const tempDir = resolveJobTempDir(config.tempDir, id);
  const outputPath = resolveJobOutputPath(config.outputDir, id, bound.output.format);

  await queue.setActive?.(id);
  await ensureDirectory(config.outputDir);
  await ensureDirectory(tempDir);

  try {
    await captureFrames({
      tempDir,
      request: bound,
      onProgress: (progress) => queue.updateProgress?.(id, progress)
    });

    await queue.updateProgress?.(id, 70);
    await encodeVideo({
      framePattern: path.join(tempDir, 'frames', 'frame-%06d.png'),
      fps: bound.template.fps,
      outputPath,
      format: bound.output.format,
      quality: bound.output.quality
    });

    await queue.updateProgress?.(id, 95);
    await sendRenderWebhook(bound.webhookUrl, { id, state: 'completed', downloadUrl: `/download/${id}` }, config.webhookTimeoutMs);
    await queue.complete?.(id, { path: outputPath, format: bound.output.format, downloadUrl: `/download/${id}` });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Render failed';
    await queue.fail?.(id, message);
    await sendRenderWebhook(bound.webhookUrl, { id, state: 'failed', error: message }, config.webhookTimeoutMs).catch(() => undefined);
    throw error;
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

export async function sendRenderWebhook(webhookUrl: string | undefined, payload: unknown, timeoutMs: number): Promise<void> {
  if (!webhookUrl) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeout);
  }
}
