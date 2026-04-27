import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { sampleTemplate, startTestServer } from '../helpers.js';

test('GET /download/:id returns completed artifact', async (t) => {
  const server = await startTestServer();
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'render-api-download-'));
  t.after(async () => {
    await server.close();
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  const create = await server.queue.addRenderJob({ template: sampleTemplate(), media: {}, output: { format: 'mp4', quality: 'draft' } });
  const artifactPath = path.join(tempDir, `${create.id}.mp4`);
  await fs.writeFile(artifactPath, 'fake-video');
  await server.queue.complete?.(create.id, { path: artifactPath, format: 'mp4', downloadUrl: `/download/${create.id}` });

  const response = await fetch(`${server.baseUrl}/download/${create.id}`);
  assert.equal(response.status, 200);
  assert.equal(await response.text(), 'fake-video');
});
