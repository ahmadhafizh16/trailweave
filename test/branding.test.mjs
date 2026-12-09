import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile, access } from 'node:fs/promises';
import { join } from 'node:path';

const expected = ['discuss', 'executor', 'init', 'manager', 'plan', 'prototype', 'research', 'verifier'];

test('all Trailweave skills have matching names', async () => {
  for (const name of expected) {
    const path = join('skills', `trailweave-${name}`, 'SKILL.md');
    const text = await readFile(path, 'utf8');
    assert.match(text, new RegExp(`^---\\nname: trailweave-${name}\\n`, 'm'));
  }
});

test('public package does not include project artifacts', async () => {
  await assert.rejects(access('artifacts'));
});

test('the public README uses the new project name', async () => {
  const text = await readFile('README.md', 'utf8');
  assert.match(text, /^# Trailweave$/m);
});

test('only the intended skill directories are present', async () => {
  const names = [];
  for (const name of await readdir('skills')) {
    try {
      await access(join('skills', name, 'SKILL.md'));
      names.push(name);
    } catch {
      // Empty directories are not part of the published tree.
    }
  }
  assert.deepEqual(names.sort(), expected.map(name => `trailweave-${name}`).sort());
});

test('cross-skill Markdown links point to packaged files', async () => {
  const visit = async directory => {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) {
        await visit(path);
      } else if (entry.name.endsWith('.md')) {
        const text = await readFile(path, 'utf8');
        for (const [, link] of text.matchAll(/\[[^\]]*\]\(([^)\s]+)/g)) {
          if (/^(?:https?:|mailto:|siyuan:|#)/.test(link)) continue;
          const target = link.split('#')[0];
          if (target) await access(resolveLink(path, target));
        }
      }
    }
  };
  await visit('skills');
});

function resolveLink(file, target) {
  return join(file, '..', target);
}
