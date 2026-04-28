import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleTemplate, startTestServer } from '../helpers.js';

test('POST /render returns a job id for valid requests', async () => {
  const server = await startTestServer();
  try {
    const response = await fetch(`${server.baseUrl}/render`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        template: sampleTemplate(),
        media: { headline: 'Hello' },
        output: { format: 'mp4', quality: 'draft' }
      })
    });

    assert.equal(response.status, 202);
    const body = await response.json() as { id: string; statusUrl: string };
    assert.equal(typeof body.id, 'string');
    assert.equal(body.statusUrl, `/status/${body.id}`);
  } finally {
    await server.close();
  }
});

test('POST /render rejects malformed templates before queueing', async () => {
  const server = await startTestServer();
  try {
    const response = await fetch(`${server.baseUrl}/render`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ template: { id: 'broken' } })
    });

    assert.equal(response.status, 400);
    const body = await response.json() as { error: string };
    assert.equal(body.error, 'Invalid render request');
  } finally {
    await server.close();
  }
});

test('POST /render rejects CSS url colors before queueing', async () => {
  const server = await startTestServer();
  try {
    const response = await fetch(`${server.baseUrl}/render`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        template: sampleTemplate({ backgroundColor: 'url(http://169.254.169.254/latest/meta-data/)' }),
        media: {},
        output: { format: 'mp4', quality: 'draft' }
      })
    });

    assert.equal(response.status, 400);
    const body = await response.json() as { error: string };
    assert.equal(body.error, 'Invalid render request');
  } finally {
    await server.close();
  }
});
