import { spawn } from 'node:child_process';
import path from 'node:path';
import { OutputFormat, QualityPreset } from '../schema.js';

export interface EncodeOptions {
  framePattern: string;
  fps: number;
  outputPath: string;
  format: OutputFormat;
  quality: QualityPreset;
  audioInputs?: string[];
}

const QUALITY_ARGS: Record<QualityPreset, string[]> = {
  draft: ['-crf', '32', '-preset', 'veryfast'],
  standard: ['-crf', '24', '-preset', 'medium'],
  high: ['-crf', '18', '-preset', 'slow']
};

export function buildFfmpegArgs(options: EncodeOptions): string[] {
  const args = [
    '-y',
    '-framerate',
    String(options.fps),
    '-i',
    options.framePattern
  ];

  for (const input of options.audioInputs ?? []) {
    args.push('-i', input);
  }

  if (options.audioInputs && options.audioInputs.length > 1) {
    const inputs = options.audioInputs.map((_input, index) => `[${index + 1}:a]`).join('');
    args.push('-filter_complex', `${inputs}amix=inputs=${options.audioInputs.length}:duration=longest[aout]`, '-map', '0:v', '-map', '[aout]');
  } else if (options.audioInputs?.length === 1) {
    args.push('-map', '0:v', '-map', '1:a');
  }

  if (options.format === 'mp4') {
    args.push('-c:v', 'libx264', ...QUALITY_ARGS[options.quality], '-pix_fmt', 'yuv420p', '-movflags', '+faststart');
    if (options.audioInputs?.length) args.push('-c:a', 'aac');
  } else {
    args.push('-c:v', 'libvpx-vp9', '-b:v', options.quality === 'high' ? '3M' : options.quality === 'standard' ? '1.5M' : '700k');
    if (options.audioInputs?.length) args.push('-c:a', 'libopus');
  }

  args.push(options.outputPath);
  return args;
}

export async function encodeVideo(options: EncodeOptions): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const child = spawn('ffmpeg', buildFfmpegArgs(options), {
      cwd: path.dirname(options.outputPath),
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let stderr = '';
    child.stderr.on('data', (chunk) => {
      stderr += String(chunk);
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}: ${stderr.slice(-1000)}`));
    });
  });
}
