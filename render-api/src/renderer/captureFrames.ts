import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';
import { RenderRequest, calculateDurationMs } from '../schema.js';
import { ensureDirectory } from '../storage/files.js';
import { renderTemplateDocument } from './renderDocument.js';

export interface CaptureFramesOptions {
  tempDir: string;
  request: RenderRequest;
  onProgress?: (progress: number) => Promise<void> | void;
}

export async function captureFrames({ tempDir, request, onProgress }: CaptureFramesOptions): Promise<string[]> {
  await ensureDirectory(tempDir);
  const frameDir = path.join(tempDir, 'frames');
  await ensureDirectory(frameDir);

  const durationMs = calculateDurationMs(request.template);
  const frameCount = Math.max(1, Math.ceil((durationMs / 1000) * request.template.fps));
  const browser = await chromium.launch({ headless: true });
  const files: string[] = [];

  try {
    const page = await browser.newPage({
      viewport: {
        width: request.template.width,
        height: request.template.height
      },
      deviceScaleFactor: 1
    });
    await page.route('**/*', (route) => route.abort());

    for (let index = 0; index < frameCount; index += 1) {
      const timeMs = Math.floor((index / request.template.fps) * 1000);
      await page.setContent(renderTemplateDocument(request.template, timeMs), { waitUntil: 'load' });
      const filePath = path.join(frameDir, `frame-${String(index).padStart(6, '0')}.png`);
      await page.screenshot({ path: filePath, type: 'png' });
      files.push(filePath);
      await onProgress?.((index + 1) / frameCount * 60);
    }
  } finally {
    await browser.close();
  }

  await fs.writeFile(path.join(frameDir, 'frames.txt'), files.join('\n'));
  return files;
}
