#!/usr/bin/env node
// Bundles the draft dialog's Copy frame (src/copy-frame/main.ts + @forge/bridge) into resources/copy-frame/copy.js,
// the Custom UI resource the panel shows with <Frame resource="copy-frame" />. Run before `forge deploy`.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
await build({
  entryPoints: [resolve(root, 'src/copy-frame/main.ts')],
  outfile: resolve(root, 'resources/copy-frame/copy.js'),
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020', 'safari15'],
  minify: true,
  legalComments: 'none',
  logLevel: 'warning',
});
console.log('copy-frame: resources/copy-frame/copy.js built');
