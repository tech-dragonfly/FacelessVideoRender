import { z } from 'zod';
import { isSafeCssColor } from './renderer/cssSafety.js';

const SafeCssColorSchema = z.string().refine(isSafeCssColor, {
  message: 'Must be a safe CSS color'
});

export const AnimationSchema = z.object({
  id: z.string(),
  type: z.enum(['fade', 'slide']),
  duration: z.number().nonnegative(),
  mode: z.enum(['in', 'out'])
});

export const ElementSchema = z.object({
  id: z.string(),
  type: z.enum(['image', 'text', 'audio', 'video', 'shape']),
  name: z.string(),
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  color: SafeCssColorSchema.optional(),
  trackId: z.string().optional(),
  startAt: z.number().nonnegative().optional(),
  duration: z.number().positive().optional(),
  animations: z.array(AnimationSchema).optional()
});

export const TrackSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['video', 'audio', 'text'])
});

export const TemplateSchema = z.object({
  version: z.string().default('1.0.0'),
  id: z.string(),
  name: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.number().int().positive(),
  backgroundColor: SafeCssColorSchema,
  elements: z.array(ElementSchema),
  tracks: z.array(TrackSchema),
  thumbnail: z.string().optional()
});

export const MediaBindingSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.object({
    url: z.string().url(),
    volume: z.number().min(0).max(2).optional(),
    startAt: z.number().nonnegative().optional(),
    duration: z.number().positive().optional()
  })
]);

export const RenderRequestSchema = z.object({
  template: TemplateSchema,
  media: z.record(z.string(), MediaBindingSchema).default({}),
  output: z.object({
    format: z.enum(['mp4', 'webm']).default('mp4'),
    quality: z.enum(['draft', 'standard', 'high']).default('standard')
  }).default({ format: 'mp4', quality: 'standard' }),
  webhookUrl: z.string().url().optional()
}).superRefine((value, ctx) => {
  const maxEnd = value.template.elements.reduce((max, element) => {
    const startAt = element.startAt ?? 0;
    const duration = element.duration ?? 1000;
    return Math.max(max, startAt + duration);
  }, 1000);

  if (maxEnd <= 0) {
    ctx.addIssue({ code: 'custom', message: 'Template duration must be positive' });
  }
});

export type Template = z.infer<typeof TemplateSchema>;
export type RenderRequest = z.infer<typeof RenderRequestSchema>;
export type MediaBinding = z.infer<typeof MediaBindingSchema>;
export type OutputFormat = RenderRequest['output']['format'];
export type QualityPreset = RenderRequest['output']['quality'];

export function calculateDurationMs(template: Template): number {
  return template.elements.reduce((max, element) => {
    return Math.max(max, (element.startAt ?? 0) + (element.duration ?? 1000));
  }, 1000);
}

export function validateRenderLimits(request: RenderRequest, limits: { maxDurationMs: number; maxWidth: number; maxHeight: number; maxFps: number }) {
  const durationMs = calculateDurationMs(request.template);
  const issues: string[] = [];

  if (durationMs > limits.maxDurationMs) issues.push(`Template duration ${durationMs}ms exceeds max ${limits.maxDurationMs}ms`);
  if (request.template.width > limits.maxWidth) issues.push(`Template width ${request.template.width} exceeds max ${limits.maxWidth}`);
  if (request.template.height > limits.maxHeight) issues.push(`Template height ${request.template.height} exceeds max ${limits.maxHeight}`);
  if (request.template.fps > limits.maxFps) issues.push(`Template fps ${request.template.fps} exceeds max ${limits.maxFps}`);

  return issues;
}
