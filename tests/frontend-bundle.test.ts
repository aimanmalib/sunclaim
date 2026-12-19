// The UI Kit bundles (src/frontend) run in the browser: a value import that reaches @forge/api, @forge/kvs or
// @forge/resolver breaks `forge deploy` ("Can't resolve 'async_hooks'"), which unit tests otherwise never see.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const SERVER_ONLY = /from '@forge\/(api|kvs|resolver)'/;
const VALUE_IMPORT = /^import\s+(?!type\b)[^;]*?from\s+'(\.{1,2}\/[^']+)'/gms;

function filesIn(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? filesIn(join(dir, e.name)) : /\.tsx?$/.test(e.name) ? [join(dir, e.name)] : []);
}

function resolveImport(from: string, spec: string): string | null {
  const base = resolve(dirname(from), spec);
  for (const c of [`${base}.ts`, `${base}.tsx`, join(base, 'index.ts')]) if (existsSync(c)) return c;
  return null;
}

/** The chain of value imports from `start` to a file that imports server-only Forge packages, or null. */
function serverChain(start: string, seen = new Set<string>()): string[] | null {
  if (seen.has(start)) return null;
  seen.add(start);
  const text = readFileSync(start, 'utf8');
  if (SERVER_ONLY.test(text)) return [start];
  for (const m of text.matchAll(VALUE_IMPORT)) {
    const next = resolveImport(start, m[1]!);
    const chain = next ? serverChain(next, seen) : null;
    if (chain) return [start, ...chain];
  }
  return null;
}

describe('UI Kit bundles', () => {
  it('never import server-only Forge packages through a value import', () => {
    const root = resolve(__dirname, '../src/frontend');
    const chains = filesIn(root).map((f) => serverChain(f)).filter((c): c is string[] => c !== null);
    expect(chains.map((c) => c.map((f) => f.slice(root.length - 'src/frontend'.length)).join(' -> '))).toEqual([]);
  });
});
