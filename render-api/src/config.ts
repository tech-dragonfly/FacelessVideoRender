import path from 'node:path';
import { z } from 'zod';

const ConfigSchema = z.object({
  port: z.coerce.number().int().positive().default(4000),
  redisUrl: z.string().optional(),
  queueMode: z.enum(['memory', 'redis']).default(process.env.NODE_ENV === 'test' ? 'memory' : 'redis'),
  outputDir: z.string().default(process.env.RAILWAY_VOLUME_MOUNT_PATH || path.resolve(process.cwd(), 'render-api', 'output')),
  tempDir: z.string().default(path.resolve(process.cwd(), 'render-api', '.tmp')),
  maxDurationMs: z.coerce.number().int().positive().default(180_000),
  maxWidth: z.coerce.number().int().positive().default(3840),
  maxHeight: z.coerce.number().int().positive().default(3840),
  maxFps: z.coerce.number().int().positive().default(60),
  webhookTimeoutMs: z.coerce.number().int().positive().default(5000)
});

export type RenderApiConfig = z.infer<typeof ConfigSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): RenderApiConfig {
  return ConfigSchema.parse({
    port: env.PORT,
    redisUrl: env.REDIS_URL,
    queueMode: env.RENDER_QUEUE_MODE,
    outputDir: env.RENDER_OUTPUT_DIR,
    tempDir: env.RENDER_TEMP_DIR,
    maxDurationMs: env.RENDER_MAX_DURATION_MS,
    maxWidth: env.RENDER_MAX_WIDTH,
    maxHeight: env.RENDER_MAX_HEIGHT,
    maxFps: env.RENDER_MAX_FPS,
    webhookTimeoutMs: env.WEBHOOK_TIMEOUT_MS
  });
}
