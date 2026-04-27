import http from 'node:http';
import { once } from 'node:events';
import { createApp } from '../src/server.js';
import { loadConfig } from '../src/config.js';
import { MemoryRenderQueue } from '../src/queue.js';
import { Template } from '../src/schema.js';

export function sampleTemplate(overrides: Partial<Template> = {}): Template {
  return {
    version: '1.0.0',
    id: 'sample-template',
    name: 'Sample Template',
    width: 320,
    height: 180,
    fps: 10,
    backgroundColor: '#000000',
    elements: [
      {
        id: 'title',
        type: 'text' as const,
        name: '{{headline}}',
        x: 20,
        y: 20,
        width: 120,
        height: 40,
        startAt: 0,
        duration: 1000
      }
    ],
    tracks: [{ id: 'track-text-1', name: 'Text 1', type: 'text' as const }],
    ...overrides
  };
}

export async function startTestServer() {
  const queue = new MemoryRenderQueue();
  const config = loadConfig({
    NODE_ENV: 'test',
    RENDER_QUEUE_MODE: 'memory',
    RENDER_OUTPUT_DIR: 'render-api/output-test'
  });
  const app = createApp({ config, queue });
  const server = http.createServer(app);
  server.listen(0);
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Unable to bind test server');
  return {
    queue,
    server,
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: async () => {
      server.close();
      await once(server, 'close');
    }
  };
}
