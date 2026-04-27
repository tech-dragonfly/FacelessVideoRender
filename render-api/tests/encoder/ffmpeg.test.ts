import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFfmpegArgs } from '../../src/encoder/ffmpeg.js';

test('buildFfmpegArgs creates MP4 encoding args without shell strings', () => {
  const args = buildFfmpegArgs({
    framePattern: 'frames/frame-%06d.png',
    fps: 30,
    outputPath: 'output/job.mp4',
    format: 'mp4',
    quality: 'standard'
  });

  assert.deepEqual(args.slice(0, 5), ['-y', '-framerate', '30', '-i', 'frames/frame-%06d.png']);
  assert.ok(args.includes('libx264'));
  assert.ok(args.includes('yuv420p'));
  assert.equal(args.at(-1), 'output/job.mp4');
});

test('buildFfmpegArgs supports WebM output', () => {
  const args = buildFfmpegArgs({
    framePattern: 'frames/frame-%06d.png',
    fps: 24,
    outputPath: 'output/job.webm',
    format: 'webm',
    quality: 'draft'
  });

  assert.ok(args.includes('libvpx-vp9'));
  assert.equal(args.at(-1), 'output/job.webm');
});

test('buildFfmpegArgs mixes multiple audio inputs', () => {
  const args = buildFfmpegArgs({
    framePattern: 'frames/frame-%06d.png',
    fps: 30,
    outputPath: 'output/job.mp4',
    format: 'mp4',
    quality: 'high',
    audioInputs: ['voice.mp3', 'music.mp3']
  });

  assert.ok(args.includes('-filter_complex'));
  assert.ok(args.some((arg) => arg.includes('amix=inputs=2')));
  assert.ok(args.includes('aac'));
});
