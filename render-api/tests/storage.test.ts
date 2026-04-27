import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { resolveJobOutputPath } from '../src/storage/files.js';

test('resolveJobOutputPath constrains artifacts to output directory', () => {
  const output = path.resolve('render-api/output-test');
  const resolved = resolveJobOutputPath(output, 'job_123', 'mp4');
  assert.equal(resolved, path.join(output, 'job_123.mp4'));
});

test('resolveJobOutputPath rejects path traversal job ids', () => {
  assert.throws(() => resolveJobOutputPath('render-api/output-test', '../secret', 'mp4'), /Invalid job id/);
});
