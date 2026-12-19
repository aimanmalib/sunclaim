// The repository becomes public on submission day. Tracked text must not carry paths of the build host
// (they name internal tooling and are useless to a reader). The one exception is the CI workflow, which the
// house generator writes with its template path in a comment and which is not edited by hand.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
// Built from parts so this file does not match itself.
const HOST_PATHS = ['/home/' + 'claude', '~/' + 'ops/'];
const GENERATED = new Set(['.depot/workflows/gerbang.yml']);
// Used only when there is no git checkout (an exported tree): skip what git ignores or never tracks.
const SKIP_DIRS = new Set(['.git', 'node_modules', '.next', 'dist', 'out', 'test-results', 'playwright-report', 'work']);
const SKIP_FILES = new Set(['NEXT.md', 'CLAUDE.md', 'CLAUDE.local.md']);

function trackedFiles(): string[] {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  try {
    return execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, env, encoding: 'utf8' }).split('\0').filter(Boolean);
  } catch {
    const out: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        if (statSync(full).isDirectory()) {
          if (!SKIP_DIRS.has(name)) walk(full);
        } else if (!SKIP_FILES.has(name)) out.push(relative(ROOT, full));
      }
    };
    walk(ROOT);
    return out;
  }
}

export function hostPathProblems(files: Record<string, string>): string[] {
  const problems: string[] = [];
  for (const [rel, text] of Object.entries(files)) {
    if (GENERATED.has(rel) || text.includes('\0')) continue;
    text.split('\n').forEach((line, i) => {
      const hit = HOST_PATHS.find((p) => line.includes(p));
      if (hit) problems.push(`${rel}:${i + 1} names a host path (${hit})`);
    });
  }
  return problems;
}

describe('public repository text', () => {
  it('tracked files name no build-host paths', () => {
    const files: Record<string, string> = {};
    for (const rel of trackedFiles()) {
      const full = join(ROOT, rel);
      try {
        if (statSync(full).isFile() && statSync(full).size < 2_000_000) files[rel] = readFileSync(full, 'utf8');
      } catch {
        // deleted in the working tree but still in the index
      }
    }
    expect(Object.keys(files).length).toBeGreaterThan(50);
    expect(hostPathProblems(files)).toEqual([]);
  });

  it('the check flags a host path and allows the generated CI file', () => {
    expect(hostPathProblems({ 'docs/x.md': 'see ' + HOST_PATHS[1] + 'codegeist/links.txt' })).toEqual([
      'docs/x.md:1 names a host path (' + HOST_PATHS[1] + ')',
    ]);
    expect(hostPathProblems({ '.depot/workflows/gerbang.yml': '# from ' + HOST_PATHS[1] + 'depot' })).toEqual([]);
  });
});
