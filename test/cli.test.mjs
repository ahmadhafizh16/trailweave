import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

test('help explains installation without changing the project', () => {
  const result = spawnSync(process.execPath, [resolve('bin/trailweave.mjs'), '--help'], { encoding: 'utf8' });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Trailweave/);
  assert.match(result.stdout, /--global/);
});

test('unknown options are passed to the skills installer and fail', () => {
  const result = spawnSync(process.execPath, [resolve('bin/trailweave.mjs'), '--not-a-trailweave-option'], { encoding: 'utf8' });
  assert.notEqual(result.status, 0);
});
