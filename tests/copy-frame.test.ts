import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import en from '../locales/en.json';
import ms from '../locales/ms.json';
import { copyPayload, copyText, draftCopyText, readPayload } from '../src/frontend/panel/copy-text';

describe('draft copy text', () => {
  it('copies the edited subject, a blank line, then the edited message', () => {
    expect(draftCopyText(' Claim: battery ', 'Hello\nLine two\n\n')).toBe('Claim: battery\n\nHello\nLine two');
  });
  it('carries the labels from the locale files', () => {
    expect(copyPayload(en, 's', 'b').labels).toEqual({ copy: en['panel.draft_copy'], copied: en['panel.draft_copied'], failed: en['panel.draft_copy_failed'] });
    expect(copyPayload(ms, 's', 'b').labels.copy).toBe(ms['panel.draft_copy']);
  });
  it('accepts only a well-formed payload from the shared event bus', () => {
    const good = copyPayload(en, 's', 'b');
    expect(readPayload(good)).toEqual(good);
    expect(readPayload(null)).toBeNull();
    expect(readPayload({ text: 'x' })).toBeNull();
    expect(readPayload({ text: 1, labels: good.labels })).toBeNull();
  });
});

describe('copying to the clipboard', () => {
  it('uses the Clipboard API when it works', async () => {
    let got = '';
    const ok = await copyText('abc', { writeText: async (t) => { got = t; }, fallback: () => { throw new Error('not used'); } });
    expect(ok).toBe(true);
    expect(got).toBe('abc');
  });
  it('falls back to the copy command when the Clipboard API is refused or missing', async () => {
    expect(await copyText('abc', { writeText: async () => { throw new Error('denied'); }, fallback: () => true })).toBe(true);
    expect(await copyText('abc', { fallback: () => true })).toBe(true);
  });
  it('reports failure when neither way copies', async () => {
    expect(await copyText('abc', { writeText: async () => { throw new Error('denied'); }, fallback: () => false })).toBe(false);
    expect(await copyText('abc', { fallback: () => { throw new Error('no'); } })).toBe(false);
  });
});

describe('copy frame resource', () => {
  const manifest = parse(readFileSync('manifest.yml', 'utf8'));
  const html = readFileSync('resources/copy-frame/index.html', 'utf8');
  const css = readFileSync('resources/copy-frame/copy.css', 'utf8');

  it('is a manifest resource the panel names', () => {
    expect(manifest.resources).toContainEqual({ key: 'copy-frame', path: 'resources/copy-frame' });
    expect(readFileSync('src/frontend/index.tsx', 'utf8')).toContain('<Frame resource="copy-frame" />');
  });
  it('loads only its own files: no inline script or style, no other host, no external permission', () => {
    expect(html).not.toMatch(/<script>(?!<\/script>)|<script[^>]*>[^<]+<\/script>/);
    expect(html).not.toMatch(/style=|<style/);
    expect(html + css).not.toMatch(/https?:\/\//);
    expect([...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1])).toEqual(['copy.css', 'copy.js']);
    expect(manifest.permissions?.external).toBeUndefined();
    expect(manifest.permissions?.content).toBeUndefined();
  });
  it('is built before every deploy', () => {
    expect(readFileSync('scripts/forge-deploy.sh', 'utf8')).toMatch(/bina-copy-frame\.mjs[\s\S]*forge deploy/);
  });
});
