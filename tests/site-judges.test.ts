// The public site repeats the «Try your own installation» steps of docs/JUDGES.md. Its serial, brand, minutes and
// years live in site/data/site.json; this keeps them equal to the guide, and both languages filling every value.
import { describe, expect, it } from 'vitest';
import site from '../site/data/site.json';
import en from '../site/messages/en.json';
import ms from '../site/messages/ms.json';
import { judgeSection } from './helpers/judges-doc';

const judge = site.judgeTry;

describe('public site copy', () => {
  it('never says the app is still to come, in either language (the site is public)', () => {
    const { holding: _h, holdingMeta: _m, ...enPublic } = en;
    const { holding: _h2, holdingMeta: _m2, ...msPublic } = ms;
    expect(JSON.stringify(enPublic)).not.toMatch(/coming soon|in development|live yet|coming demo/i);
    expect(JSON.stringify(msPublic)).not.toMatch(/akan datang|sedang dibina|belum ada/i);
  });
});

describe('site judge section', () => {
  it('uses the serial, brand, minutes and years of docs/JUDGES.md', () => {
    const section = judgeSection();
    expect(section).toContain(`## Try your own installation (${judge.minutes} minutes)`);
    expect(section).toContain(`serial number **${judge.serial}**`);
    expect(section).toContain(`brand **${judge.brand}**`);
    expect(section).toContain(`install date to ${judge.oldYears} years ago`);
  });

  it('has the same steps in English and Malay, each value used', () => {
    expect(Object.keys(ms.judges)).toEqual(Object.keys(en.judges));
    for (const messages of [en.judges, ms.judges]) {
      const all = Object.values(messages).join('\n');
      for (const v of ['{minutes}', '{brand}', '{serial}', '{years}']) expect(all).toContain(v);
    }
  });
});
