import { Queue, Job } from 'bullmq';
import { Redis } from 'ioredis';
import { randomUUID } from 'node:crypto';
import { RenderRequest } from './schema.js';

export type RenderJobState = 'queued' | 'active' | 'completed' | 'failed' | 'unknown';

export interface RenderJobStatus {
  id: string;
  state: RenderJobState;
  progress: number;
  error?: string;
  artifact?: {
    path: string;
    format: 'mp4' | 'webm';
    downloadUrl: string;
  };
}

export interface RenderQueue {
  addRenderJob(request: RenderRequest): Promise<{ id: string }>;
  getStatus(id: string): Promise<RenderJobStatus | null>;
  getRequest?(id: string): Promise<RenderRequest | null>;
  setActive?(id: string): Promise<void>;
  updateProgress?(id: string, progress: number): Promise<void>;
  complete?(id: string, artifact: NonNullable<RenderJobStatus['artifact']>): Promise<void>;
  fail?(id: string, error: string): Promise<void>;
  close?(): Promise<void>;
}

export class MemoryRenderQueue implements RenderQueue {
  private readonly jobs = new Map<string, RenderJobStatus & { request: RenderRequest }>();

  async addRenderJob(request: RenderRequest): Promise<{ id: string }> {
    const id = randomUUID();
    this.jobs.set(id, { id, request, state: 'queued', progress: 0 });
    return { id };
  }

  async getStatus(id: string): Promise<RenderJobStatus | null> {
    const job = this.jobs.get(id);
    if (!job) return null;
    const { request: _request, ...status } = job;
    return status;
  }

  async getRequest(id: string): Promise<RenderRequest | null> {
    return this.jobs.get(id)?.request ?? null;
  }

  async setActive(id: string): Promise<void> {
    const job = this.jobs.get(id);
    if (job) job.state = 'active';
  }

  async updateProgress(id: string, progress: number): Promise<void> {
    const job = this.jobs.get(id);
    if (job) job.progress = Math.max(0, Math.min(100, Math.round(progress)));
  }

  async complete(id: string, artifact: NonNullable<RenderJobStatus['artifact']>): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      job.state = 'completed';
      job.progress = 100;
      job.artifact = artifact;
    }
  }

  async fail(id: string, error: string): Promise<void> {
    const job = this.jobs.get(id);
    if (job) {
      job.state = 'failed';
      job.error = sanitizeError(error);
    }
  }
}

export class BullRenderQueue implements RenderQueue {
  private readonly connection: Redis;
  private readonly queue: Queue<RenderRequest>;

  constructor(redisUrl: string) {
    this.connection = new Redis(redisUrl, { maxRetriesPerRequest: null });
    this.queue = new Queue<RenderRequest>('render-jobs', { connection: this.connection });
  }

  async addRenderJob(request: RenderRequest): Promise<{ id: string }> {
    const job = await this.queue.add('render', request, {
      attempts: 2,
      removeOnComplete: false,
      removeOnFail: false
    });
    return { id: String(job.id) };
  }

  async getStatus(id: string): Promise<RenderJobStatus | null> {
    const job = await Job.fromId(this.queue, id);
    if (!job) return null;

    const state = await job.getState();
    const progress = typeof job.progress === 'number' ? job.progress : 0;
    const returnValue = job.returnvalue as Partial<RenderJobStatus> | null;

    return {
      id,
      state: mapBullState(state),
      progress: Math.max(0, Math.min(100, Math.round(progress))),
      error: job.failedReason ? sanitizeError(job.failedReason) : undefined,
      artifact: returnValue?.artifact
    };
  }

  async close(): Promise<void> {
    await this.queue.close();
    this.connection.disconnect();
  }
}

export function createRenderQueue(options: { mode: 'memory' | 'redis'; redisUrl?: string }): RenderQueue {
  if (options.mode === 'memory') return new MemoryRenderQueue();
  if (!options.redisUrl) throw new Error('REDIS_URL is required when RENDER_QUEUE_MODE=redis');
  return new BullRenderQueue(options.redisUrl);
}

function mapBullState(state: string): RenderJobState {
  if (state === 'waiting' || state === 'delayed' || state === 'prioritized') return 'queued';
  if (state === 'active') return 'active';
  if (state === 'completed') return 'completed';
  if (state === 'failed') return 'failed';
  return 'unknown';
}

export function sanitizeError(error: string): string {
  return error.replace(/[A-Z]:\\[^\s]+/g, '[path]').replace(/\/[^\s]+/g, '[path]').slice(0, 500);
}
