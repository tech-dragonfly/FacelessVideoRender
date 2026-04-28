import { startServer } from './server.js';
import { startWorker } from './worker.js';

const { server, queue } = await startServer();
const workerRuntime = await startWorker();

async function shutdown() {
  server.close();
  await queue.close?.();
  await workerRuntime.close();
  process.exit(0);
}

process.on('SIGTERM', () => {
  void shutdown();
});

process.on('SIGINT', () => {
  void shutdown();
});
