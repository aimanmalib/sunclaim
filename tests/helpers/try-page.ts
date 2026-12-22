// The site's /try page against the real panel: for every sample report, language and cause, the page's view equals what
// the panel resolver returns after "Load sample", and the committed bundle is the current source.
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';
import { FAULT_CAUSES } from '../../engine/terms';
import { OUTPUT, bundle } from '../../scripts/bina-enjin-laman.mjs';
import * as source from '../../scripts/enjin-laman';
import site from '../../site/data/site.json';
import * as built from '../../site/lib/try-engine.mjs';
import type { PanelView } from '../../src/panel';
import { SAMPLE, sampleWorld } from './sample-run';

// The only differences allowed: the register's own id and the Jira work item key.
const comparable = (view: PanelView) => ({ ...view, issueKey: '', result: { ...view.result, installationId: '' } });

export async function expectTryPageMatchesPanel() {
  expect(await bundle(), 'stale: node scripts/bina-enjin-laman.mjs').toBe(readFileSync(OUTPUT, 'utf8'));
  expect(built.reports.map((r) => r.ref)).toEqual(SAMPLE.reports.map((r) => r.ref));
  expect(SAMPLE.reports.map((r) => r.ref)).toContain(site.tryStart);
  expect(built.decisions.map((d) => d.id)).toEqual(site.outcomes);

  for (const locale of ['en', 'ms'] as const) {
    const { sample, panel } = sampleWorld();
    const loaded = await sample.load({ projectKey: 'SV', locale });
    if (!loaded.ok || !loaded.state.loaded) throw new Error('sample did not load');
    for (const [i, key] of loaded.state.loaded.workItems.entries()) {
      const { ref } = SAMPLE.reports[i]!;
      for (const cause of [null, ...FAULT_CAUSES]) {
        const real = await panel.saveAnswers(key, { cause, evidence: [] });
        if (!real.ok) throw new Error(real.error);
        expect(comparable(source.viewOf(ref, locale, cause)), `${ref} ${locale} ${cause}`).toEqual(comparable(real.view));
        expect(built.open(ref, locale, cause)).toEqual(source.open(ref, locale, cause));
        expect(built.open(ref, locale, cause).decision).toBe(real.view.result.decision);
      }
    }
  }
}
