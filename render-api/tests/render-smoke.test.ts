import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { captureFrames } from '../src/renderer/captureFrames.js';
import { sampleTemplate } from './helpers.js';

test('captureFrames creates non-empty PNG frames', async (t) => {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'render-api-frames-'));
  t.after(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  try {
    const frames = await captureFrames({
      tempDir,
      request: {
        template: sampleTemplate({ fps: 1, elements: [{ ...sampleTemplate().elements[0], duration: 1000 }] }),
        media: {},
        output: { format: 'mp4', quality: 'draft' }
      }
    });

    assert.equal(frames.length, 1);
    const stat = await fs.stat(frames[0]);
    assert.ok(stat.size > 0);
  } catch (error) {
    if (error instanceof Error && /Executable doesn't exist|browserType.launch/.test(error.message)) {
      t.skip('Playwright browser is not installed in this environment');
      return;
    }
    throw error;
  }
});
