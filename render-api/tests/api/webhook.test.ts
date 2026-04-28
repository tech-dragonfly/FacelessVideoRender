import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { once } from 'node:events';
import { sendRenderWebhook } from '../../src/jobs/renderJob.js';

test('sendRenderWebhook posts completion payload', async () => {
  const received: unknown[] = [];
  const webhookServer = http.createServer((req, res) => {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      received.push(JSON.parse(body));
      res.writeHead(204).end();
    });
  });
  webhookServer.listen(0);
  await once(webhookServer, 'listening');
  const address = webhookServer.address();
  if (!address || typeof address === 'string') throw new Error('Unable to bind webhook server');

  try {
    await sendRenderWebhook(`http://127.0.0.1:${address.port}`, { id: 'job-1', state: 'completed' }, 1000, {
      allowInsecureLocalhost: true
    });
    assert.deepEqual(received, [{ id: 'job-1', state: 'completed' }]);
  } finally {
    webhookServer.close();
    await once(webhookServer, 'close');
  }
});

test('sendRenderWebhook rejects insecure localhost by default', async () => {
  await assert.rejects(
    () => sendRenderWebhook('http://127.0.0.1:4000', { id: 'job-1' }, 1000),
    /https|localhost|private/
  );
});
