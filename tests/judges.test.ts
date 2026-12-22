// docs/JUDGES.md embeds the decisions the sample reports give in the panel; a stale table fails here.
// Regenerate with: bash scripts/jana-contoh.sh
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '../locales/en.json';
import { DECISIONS, renderSampleTable, type Decision } from '../engine/index';
import { SAMPLE, sampleDecisions } from './helpers/sample-run';
import { expectTryPageMatchesPanel } from './helpers/try-page';

const DOC = new URL('../docs/JUDGES.md', import.meta.url);
const START = /<!-- sample-decisions:start[^>]*-->\n/;
const END = '<!-- sample-decisions:end -->';
const label = (d: Decision) => en[`decision.${d}`];

describe('docs/JUDGES.md', () => {
  it('shows the decisions the panel gives for every sample report (5/5) and covers all four outcomes', async () => {
    const rows = await sampleDecisions('en');
    expect(rows.map((r) => r.ref)).toEqual(SAMPLE.reports.map((r) => r.ref));
    expect(new Set(rows.map((r) => r.decision))).toEqual(new Set(DECISIONS));

    await expectTryPageMatchesPanel();

    const table = renderSampleTable(rows, label);
    let doc = readFileSync(DOC, 'utf8');
    const start = START.exec(doc);
    expect(start, 'start marker').not.toBeNull();
    const from = start!.index + start![0].length;
    const to = doc.indexOf(END, from);
    expect(to).toBeGreaterThan(from);
    if (process.env.SUNCLAIM_WRITE_JUDGES === '1') {
      doc = `${doc.slice(0, from)}${table}\n${doc.slice(to)}`;
      writeFileSync(DOC, doc);
    }
    expect(doc.slice(from, to)).toBe(`${table}\n`);
  }, 30_000); // bundles the /try engine, which a busy machine does slowly

  it('starts with the site requirement and names every sample count it promises', () => {
    const doc = readFileSync(DOC, 'utf8');
    expect(doc.split('\n').find((l) => l.startsWith('**Site requirement:**'))).toBe('**Site requirement:** Jira; Rovo optional for the agent steps.');
    expect(doc).toContain(`registers ${SAMPLE.installations.length} fictional installations and creates ${SAMPLE.reports.length} fault reports`);
    expect(doc).toContain(en['admin.sample.notice']);
  });
});
