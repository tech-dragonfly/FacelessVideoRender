import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleTemplate, startTestServer } from '../helpers.js';

test('GET /status/:id returns queued status for a new job', async () => {
  const server = await startTestServer();
  try {
    const create = await fetch(`${server.baseUrl}/render`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ template: sampleTemplate() })
    });
    const created = await create.json() as { id: string };

    const response = await fetch(`${server.baseUrl}/status/${created.id}`);
    assert.equal(response.status, 200);
    const body = await response.json() as { id: string; state: string; progress: number };
    assert.equal(body.id, created.id);
    assert.equal(body.state, 'queued');
    assert.equal(body.progress, 0);
  } finally {
    await server.close();
  }
});

test('GET /status/:id returns 404 for unknown jobs', async () => {
  const server = await startTestServer();
  try {
    const response = await fetch(`${server.baseUrl}/status/unknown`);
    assert.equal(response.status, 404);
  } finally {
    await server.close();
  }
});
