#!/usr/bin/env node
// Offline manifest check: validates manifest.yml against the Forge manifest schema shipped in @forge/manifest
// (the same validators `forge lint` runs), without logging in. `forge lint` needs Forge credentials once the
// manifest has an app id, so CI runs this check and `forge lint` runs only where credentials exist.
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const { validate } = require('@forge/manifest');
const file = resolve(process.argv[2] ?? 'manifest.yml');
const result = await validate(false, file);
for (const e of result.errors ?? []) console.error(`manifest: ${e.level} ${e.reference}: ${e.message} (line ${e.line})`);
if (!result.success) process.exit(1);
console.log(`manifest: ${file} valid`);
