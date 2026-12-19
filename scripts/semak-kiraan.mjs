#!/usr/bin/env node
// Keeps the test counts quoted in public text equal to the suite. Lists the root suite with
// `vitest list --json` (no tests run) and compares with the sentences in docs/SUBMISSION.md and README.md.
// Engine group = the engine, the report reader and the claim pack (the files named in ENGINE_FILES).
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { basename, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const ENGINE_FILES = /^(engine(-[a-z]+)?|report-text|claim-pack)\.test\.ts$/;

const listed = JSON.parse(
  execFileSync('npx', ['vitest', 'list', '--json'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }),
);
const total = listed.length;
const files = new Set(listed.map((t) => t.file));
const engine = listed.filter((t) => ENGINE_FILES.test(basename(t.file))).length;

const checks = [
  ['docs/SUBMISSION.md', /The repository has (\d+) automated tests, (\d+) of them on the engine/, [total, engine]],
  ['README.md', /The root suite has (\d+) tests in (\d+) files/, [total, files.size]],
];
let failed = false;
for (const [file, pattern, want] of checks) {
  const m = readFileSync(resolve(ROOT, file), 'utf8').match(pattern);
  const got = m ? m.slice(1).map(Number) : null;
  if (!got || got.some((n, i) => n !== want[i])) {
    console.error(`counts: ${file} says ${got ? got.join('/') : '(sentence missing)'}, suite has ${want.join('/')}`);
    failed = true;
  }
}
if (failed) process.exit(1);
console.log(`counts: ${total} tests in ${files.size} files, ${engine} on the engine group; docs agree`);
