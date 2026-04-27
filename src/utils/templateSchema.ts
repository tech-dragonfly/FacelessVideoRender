import { z } from 'zod';

export const AnimationSchema = z.object({
  id: z.string(),
  type: z.enum(['fade', 'slide']),
  duration: z.number(),
  mode: z.enum(['in', 'out']),
});

export const ElementSchema = z.object({
  id: z.string(),
  type: z.enum(['image', 'text', 'audio', 'video', 'shape']),
  name: z.string(),
  x: z.number(),
  y: z.number(),
  width: z.number(),
  height: z.number(),
  color: z.string().optional(),
  trackId: z.string().optional(),
  startAt: z.number().optional(),
  duration: z.number().optional(),
  animations: z.array(AnimationSchema).optional(),
});

export const TrackSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(['video', 'audio', 'text']),
});

export const TemplateStateSchema = z.object({
  version: z.string().default("1.0.0"),
  id: z.string(),
  name: z.string(),
  width: z.number(),
  height: z.number(),
  fps: z.number(),
  backgroundColor: z.string(),
  elements: z.array(ElementSchema),
  tracks: z.array(TrackSchema),
});
