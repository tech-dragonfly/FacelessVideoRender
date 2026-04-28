import express from 'express';
import cors from 'cors';
import { z } from 'zod';
import { loadConfig, RenderApiConfig } from './config.js';
import { createRenderQueue, RenderQueue } from './queue.js';
import { RenderRequest, RenderRequestSchema, validateRenderLimits } from './schema.js';
import { fileExists } from './storage/files.js';
import { isDirectEntrypoint } from './runtime.js';

export interface AppDependencies {
  config: RenderApiConfig;
  queue: RenderQueue;
  processJob?: (id: string, request: RenderRequest) => Promise<unknown>;
}

export function createApp({ config, queue, processJob }: AppDependencies) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/render', async (req, res) => {
    const parsed = RenderRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid render request', details: z.treeifyError(parsed.error) });
    }

    const limitIssues = validateRenderLimits(parsed.data, config);
    if (limitIssues.length > 0) {
      return res.status(400).json({ error: 'Render request exceeds configured limits', details: limitIssues });
    }

    try {
      const { id } = await queue.addRenderJob(parsed.data);
      if (processJob) {
        setImmediate(() => {
          processJob(id, parsed.data).catch((error) => {
            void queue.fail?.(id, error instanceof Error ? error.message : 'Render failed');
          });
        });
      }
      return res.status(202).json({ id, statusUrl: `/status/${id}` });
    } catch (error) {
      return res.status(500).json({ error: error instanceof Error ? error.message : 'Unable to enqueue render job' });
    }
  });

  app.get('/status/:id', async (req, res) => {
    const status = await queue.getStatus(req.params.id);
    if (!status) return res.status(404).json({ error: 'Render job not found' });
    return res.json(status);
  });

  app.get('/download/:id', async (req, res) => {
    const status = await queue.getStatus(req.params.id);
    if (!status) return res.status(404).json({ error: 'Render job not found' });
    if (status.state !== 'completed' || !status.artifact) {
      return res.status(409).json({ error: 'Render job is not complete' });
    }
    if (!(await fileExists(status.artifact.path))) {
      return res.status(404).json({ error: 'Render artifact not found' });
    }
    return res.download(status.artifact.path);
  });

  return app;
}

export async function startServer() {
  const config = loadConfig();
  const queue = createRenderQueue({ mode: config.queueMode, redisUrl: config.redisUrl });
  const app = createApp({ config, queue });
  const server = app.listen(config.port, () => {
    console.log(`Render API listening on :${config.port}`);
  });
  return { app, server, queue };
}

if (isDirectEntrypoint(import.meta.url)) {
  startServer().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
