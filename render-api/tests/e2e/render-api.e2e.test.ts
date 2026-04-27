import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { loadConfig } from '../../src/config.js';
import { processRenderJob } from '../../src/jobs/renderJob.js';
import { createApp } from '../../src/server.js';
import { MemoryRenderQueue } from '../../src/queue.js';
import { sampleTemplate } from '../helpers.js';
import http from 'node:http';
import { once } from 'node:events';

test('full render lifecycle creates downloadable artifact', async (t) => {
  const outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'render-api-output-'));
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'render-api-temp-'));
  const queue = new MemoryRenderQueue();
  const config = loadConfig({
    NODE_ENV: 'test',
    RENDER_QUEUE_MODE: 'memory',
    RENDER_OUTPUT_DIR: outputDir,
    RENDER_TEMP_DIR: tempDir,
    RENDER_MAX_DURATION_MS: '2000'
  });

  const app = createApp({
    config,
    queue,
    processJob: (id, request) => processRenderJob({ id, request, config, queue })
  });
  const server = http.createServer(app);
  server.listen(0);
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Unable to bind e2e server');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  t.after(async () => {
    server.close();
    await once(server, 'close');
    await fs.rm(outputDir, { recursive: true, force: true });
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  const create = await fetch(`${baseUrl}/render`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      template: sampleTemplate({ fps: 1, elements: [{ ...sampleTemplate().elements[0], duration: 1000 }] }),
      media: { headline: 'E2E Render' },
      output: { format: 'mp4', quality: 'draft' }
    })
  });
  assert.equal(create.status, 202);
  const created = await create.json() as { id: string };

  let status: { state: string; error?: string } = { state: 'queued' };
  for (let attempt = 0; attempt < 60; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const response = await fetch(`${baseUrl}/status/${created.id}`);
    status = await response.json() as { state: string; error?: string };
    if (status.state === 'completed' || status.state === 'failed') break;
  }

  if (status.state === 'failed' && /Executable doesn't exist|ffmpeg/i.test(status.error ?? '')) {
    t.skip(`Render prerequisites missing locally: ${status.error}`);
    return;
  }

  assert.equal(status.state, 'completed', status.error);
  const download = await fetch(`${baseUrl}/download/${created.id}`);
  assert.equal(download.status, 200);
  const artifact = Buffer.from(await download.arrayBuffer());
  assert.ok(artifact.length > 0);
});
