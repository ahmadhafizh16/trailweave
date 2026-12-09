#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const options = new Set([
  '-g', '--global', '-a', '--agent', '-s', '--skill', '-l', '--list',
  '-y', '--yes', '--copy', '--rename', '--metadata', '--subagent',
  '--all', '--full-depth', '--json', '-q', '--quiet', '--bypass-audit',
  '-h', '--help',
]);
const invalid = args.find(arg => arg.startsWith('-') && !options.has(arg.split('=')[0]));

if (invalid) {
  console.error(`Unknown option: ${invalid}`);
  process.exitCode = 1;
} else if (args.includes('--help') || args.includes('-h')) {
  console.log(`Trailweave installs a collection of agent skills.

Usage: npx trailweave [skills add options]

Examples:
  npx trailweave
  npx trailweave --global
  npx trailweave --agent opencode --skill '*' --yes

Options are passed to the skills installer. Install all Trailweave skills
to preserve cross-skill links. Skills are installed from the Trailweave
GitHub repository. Node.js 22.20 or later is required.`);
} else {
  const require = createRequire(import.meta.url);
  const cli = require.resolve('skills/bin/cli.mjs');
  const source = 'https://github.com/ahmadhafizh16/trailweave.git';
  const result = spawnSync(process.execPath, [cli, 'add', source, ...args], {
    stdio: 'inherit',
  });
  if (result.error) {
    console.error(`Could not start the skills installer: ${result.error.message}`);
  }
  process.exitCode = result.status ?? 1;
}
