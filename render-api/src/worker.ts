import { Worker } from 'bullmq';
import { Redis } from 'ioredis';
import { loadConfig } from './config.js';
import { BullRenderQueue, RenderQueue } from './queue.js';
import { RenderRequest } from './schema.js';
import { processRenderJob } from './jobs/renderJob.js';
import { isDirectEntrypoint } from './runtime.js';

export async function startWorker() {
  const config = loadConfig();

  if (!config.redisUrl) {
    throw new Error('REDIS_URL is required to start the render worker');
  }

  const connection = new Redis(config.redisUrl, { maxRetriesPerRequest: null });
  const queue = new BullRenderQueue(config.redisUrl);

  const worker = new Worker<RenderRequest>('render-jobs', async (job) => {
    const jobQueue: RenderQueue = {
      addRenderJob: queue.addRenderJob.bind(queue),
      getStatus: queue.getStatus.bind(queue),
      updateProgress: async (_id, progress) => {
        await job.updateProgress(Math.max(0, Math.min(100, Math.round(progress))));
      }
    };

    const artifact = await processRenderJob({ id: String(job.id), request: job.data, config, queue: jobQueue });
    return { artifact };
  }, { connection });

  worker.on('failed', (job, error) => {
    console.error(`Render job ${job?.id ?? 'unknown'} failed`, error);
  });

  async function close() {
    await worker.close();
    await queue.close?.();
    connection.disconnect();
  }

  return { worker, queue, connection, close };
}

if (isDirectEntrypoint(import.meta.url)) {
  startWorker().then(({ close }) => {
    process.on('SIGTERM', async () => {
      await close();
      process.exit(0);
    });
  }).catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
