import fs from 'node:fs/promises';
import path from 'node:path';
import dns from 'node:dns/promises';
import net from 'node:net';
import { RenderApiConfig } from '../config.js';
import { RenderJobStatus, RenderQueue } from '../queue.js';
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

type RenderArtifact = NonNullable<RenderJobStatus['artifact']>;

export async function processRenderJob({ id, request, config, queue }: ProcessRenderJobOptions): Promise<RenderArtifact> {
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
    const artifact = { path: outputPath, format: bound.output.format, downloadUrl: `/download/${id}` } satisfies RenderArtifact;
    await sendRenderWebhook(bound.webhookUrl, { id, state: 'completed', downloadUrl: artifact.downloadUrl }, config.webhookTimeoutMs);
    await queue.complete?.(id, artifact);
    return artifact;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Render failed';
    await queue.fail?.(id, message);
    await sendRenderWebhook(bound.webhookUrl, { id, state: 'failed', error: message }, config.webhookTimeoutMs).catch(() => undefined);
    throw error;
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}

export interface WebhookValidationOptions {
  allowInsecureLocalhost?: boolean;
}

export async function sendRenderWebhook(
  webhookUrl: string | undefined,
  payload: unknown,
  timeoutMs: number,
  options: WebhookValidationOptions = {}
): Promise<void> {
  if (!webhookUrl) return;
  await assertSafeWebhookUrl(webhookUrl, options);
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

export async function assertSafeWebhookUrl(webhookUrl: string, options: WebhookValidationOptions = {}): Promise<void> {
  const parsed = new URL(webhookUrl);
  const hostname = parsed.hostname.toLowerCase();

  if (options.allowInsecureLocalhost && parsed.protocol === 'http:' && isLocalHostnameOrAddress(hostname)) {
    return;
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Webhook URL must use https');
  }

  if (isLocalHostname(hostname)) {
    throw new Error('Webhook URL cannot target localhost');
  }

  const addresses = await dns.lookup(hostname, { all: true, verbatim: true });
  if (addresses.some((address) => isPrivateAddress(address.address))) {
    throw new Error('Webhook URL cannot resolve to a private or reserved address');
  }
}

function isLocalHostname(hostname: string): boolean {
  return hostname === 'localhost' || hostname.endsWith('.localhost');
}

function isLocalHostnameOrAddress(hostname: string): boolean {
  return isLocalHostname(hostname) || hostname === '127.0.0.1' || hostname === '::1' || hostname === '[::1]';
}

function isPrivateAddress(address: string): boolean {
  if (net.isIPv4(address)) {
    const parts = address.split('.').map(Number);
    const [first, second] = parts;
    return (
      first === 10 ||
      first === 127 ||
      (first === 172 && second >= 16 && second <= 31) ||
      (first === 192 && second === 168) ||
      (first === 169 && second === 254) ||
      first === 0
    );
  }

  if (net.isIPv6(address)) {
    const normalized = address.toLowerCase();
    return (
      normalized === '::1' ||
      normalized === '::' ||
      normalized.startsWith('fc') ||
      normalized.startsWith('fd') ||
      normalized.startsWith('fe80:')
    );
  }

  return true;
}
