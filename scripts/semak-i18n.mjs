#!/usr/bin/env node
// Every locale file must carry exactly the same keys as locales/en.json, and no value may be empty.
import { readdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'locales');
const load = (f) => JSON.parse(readFileSync(join(dir, f), 'utf8'));
const base = load('en.json');
const baseKeys = Object.keys(base).sort();
let failed = false;
const report = (msg) => { console.error(`i18n: ${msg}`); failed = true; };

for (const [k, v] of Object.entries(base)) if (typeof v !== 'string' || !v.trim()) report(`en.json "${k}" is empty`);
for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'en.json')) {
  const other = load(file);
  const keys = new Set(Object.keys(other));
  for (const k of baseKeys) {
    if (!keys.has(k)) report(`${file} is missing "${k}"`);
    else if (typeof other[k] !== 'string' || !other[k].trim()) report(`${file} "${k}" is empty`);
  }
  for (const k of keys) if (!(k in base)) report(`${file} has extra key "${k}"`);
}
if (failed) process.exit(1);
console.log(`i18n: ${baseKeys.length} keys consistent across locales`);
