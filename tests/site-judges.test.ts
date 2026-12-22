// The public site repeats the «Try your own installation» steps of docs/JUDGES.md. Its serial, brand, minutes and
// years live in site/data/site.json; this keeps them equal to the guide, and both languages filling every value.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import site from '../site/data/site.json';
import kit from '../site/kit.config.json';
import en from '../site/messages/en.json';
import ms from '../site/messages/ms.json';
import guide from '../site/data/judge-guide.json';
import { convert, render, runs } from '../scripts/jana-panduan.mjs';
import { judgeSection, readDoc } from './helpers/judges-doc';

const judge = site.judgeTry;

describe('public site copy', () => {
  it('never says the app is still to come, in either language (the site is public)', () => {
    const { holding: _h, holdingMeta: _m, ...enPublic } = en;
    const { holding: _h2, holdingMeta: _m2, ...msPublic } = ms;
    expect(JSON.stringify(enPublic)).not.toMatch(/coming soon|in development|live yet|coming demo/i);
    expect(JSON.stringify(msPublic)).not.toMatch(/akan datang|sedang dibina|belum ada/i);
    // The readmes a judge opens first describe the same public site.
    for (const file of ['README.md', 'README.ms.md', 'site/README.md']) {
      const text = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
      expect(text, file).not.toMatch(/coming soon|for now it is|nothing on the site is live|shows a holding page|memaparkan halaman menunggu/i);
    }
    // The «change it without touching code» table: a setting named for a file exists there, and none is left out.
    const settings = (file: string) =>
      readFileSync(new URL('../site/README.md', import.meta.url), 'utf8')
        .split('\n')
        .filter((line) => line.startsWith('|') && line.trimEnd().endsWith(`| \`${file}\` |`))
        .flatMap((line) => [...(line.split('|')[1] ?? '').matchAll(/`(\w+)`/g)].map((m) => m[1]));
    expect(settings('data/site.json').sort()).toEqual(Object.keys(site).filter((k) => !k.startsWith('_')).sort());
    expect(settings('kit.config.json')).toContain('publicAt');
    for (const key of settings('kit.config.json')) expect(Object.keys(kit)).toContain(key);
  });
});

describe('site judge section', () => {
  it('uses the serial, brand, minutes and years of docs/JUDGES.md', () => {
    const section = judgeSection();
    expect(section).toContain(`## Try your own installation (${judge.minutes} minutes)`);
    expect(section).toContain(`serial number **${judge.serial}**`);
    expect(section).toContain(`brand **${judge.brand}**`);
    expect(section).toContain(`install date to ${judge.oldYears} years ago`);
    // The /judges page is the same guide: converting it again gives the committed file (stale: node scripts/jana-panduan.mjs).
    const doc = readDoc('docs/JUDGES.md');
    expect(render(doc)).toBe(readDoc('site/data/judge-guide.json'));
    expect(render(doc.replace('5 fault reports', '6 fault reports'))).not.toBe(readDoc('site/data/judge-guide.json'));
    expect(guide.sections.map((s) => s.title)).toEqual([...doc.matchAll(/^## (.+)$/gm)].map((m) => m[1]));
    // Links to files beside the guide point into the repository; Markdown it cannot show stops the script.
    expect(runs('see [a](bukti/x.md)')).toEqual([
      'see ',
      { type: 'link', href: 'https://github.com/aimanmalib/sunclaim/blob/main/docs/bukti/x.md', content: ['a'] },
    ]);
    expect(() => runs('[a](../secret.md)')).toThrow(/unsupported link/);
    expect(() => convert('# T (about 1 minutes)\n\n### deeper\n')).toThrow(/unsupported Markdown/);
    expect(() => convert('# no length\n')).toThrow(/about N minutes/);
  });

  it('has the same steps in English and Malay, each value used', () => {
    expect(Object.keys(ms.judges)).toEqual(Object.keys(en.judges));
    for (const messages of [en.judges, ms.judges]) {
      const all = Object.values(messages).join('\n');
      for (const v of ['{minutes}', '{brand}', '{serial}', '{years}']) expect(all).toContain(v);
    }
  });
});
