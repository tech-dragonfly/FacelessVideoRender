import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { loadConfig } from './config.js';
import { BullRenderQueue } from './queue.js';
import { RenderRequest } from './schema.js';
import { processRenderJob } from './jobs/renderJob.js';

const config = loadConfig();

if (!config.redisUrl) {
  console.error('REDIS_URL is required to start the render worker');
  process.exit(1);
}

const connection = new Redis(config.redisUrl, { maxRetriesPerRequest: null });
const queue = new BullRenderQueue(config.redisUrl);

const worker = new Worker<RenderRequest>('render-jobs', async (job) => {
  await processRenderJob({ id: String(job.id), request: job.data, config, queue });
}, { connection });

worker.on('failed', (job, error) => {
  console.error(`Render job ${job?.id ?? 'unknown'} failed`, error);
});

process.on('SIGTERM', async () => {
  await worker.close();
  await queue.close?.();
  connection.disconnect();
  process.exit(0);
});
