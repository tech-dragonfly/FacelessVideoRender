import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { isDirectEntrypoint } from '../src/runtime.js';

const packageJson = JSON.parse(fs.readFileSync(path.resolve('package.json'), 'utf8')) as {
  scripts: Record<string, string>;
};

for (const scriptName of ['start', 'start:all', 'worker']) {
  test(`${scriptName} script points at a built entrypoint`, () => {
    const script = packageJson.scripts[scriptName];
    const match = /^node\s+(dist\/src\/[A-Za-z]+\.js)$/.exec(script);

    assert.ok(match, `${scriptName} should run a dist/src entrypoint`);
    assert.ok(fs.existsSync(path.resolve(match[1])), `${match[1]} should exist after build`);
  });
}

test('direct entrypoint detection supports Windows-style resolved paths', () => {
  const serverPath = path.resolve('dist/src/server.js');
  assert.equal(isDirectEntrypoint(pathToFileURL(serverPath).href, serverPath), true);
});
