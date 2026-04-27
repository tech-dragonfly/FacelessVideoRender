import fs from 'node:fs/promises';
import path from 'node:path';

const JOB_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

export async function ensureDirectory(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

export function assertSafeJobId(jobId: string): void {
  if (!JOB_ID_PATTERN.test(jobId)) {
    throw new Error('Invalid job id');
  }
}

export function resolveJobOutputPath(outputDir: string, jobId: string, extension: 'mp4' | 'webm'): string {
  assertSafeJobId(jobId);
  const root = path.resolve(outputDir);
  const target = path.resolve(root, `${jobId}.${extension}`);
  const relative = path.relative(root, target);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error('Resolved output path escapes output directory');
  }

  return target;
}

export function resolveJobTempDir(tempDir: string, jobId: string): string {
  assertSafeJobId(jobId);
  const root = path.resolve(tempDir);
  const target = path.resolve(root, jobId);
  const relative = path.relative(root, target);

  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    throw new Error('Resolved temp path escapes temp directory');
  }

  return target;
}

export async function fileExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}
