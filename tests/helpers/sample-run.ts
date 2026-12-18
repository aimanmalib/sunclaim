// Loads config/sample-data.json the way the admin page does, then opens every sample work item in the panel with the
// default terms and report parsing. docs/JUDGES.md and the sample tests both read the decisions from here.
import defaults from '../../config/warranty-terms.json';
import parsingConfig from '../../config/report-parsing.json';
import rawSample from '../../config/sample-data.json';
import { parseReportParsing, parseSampleData, type SampleDecisionRow, type SampleLocale } from '../../engine/index';
import { AnswersStore } from '../../src/answers';
import { messagesFor } from '../../src/i18n';
import { panelApi } from '../../src/panel';
import { sampleApi } from '../../src/sample';
import { Register } from '../../src/storage';
import { FakeJira } from './fake-jira';
import { MemoryStore, counterIds } from './memory-store';

export const SAMPLE = parseSampleData(rawSample);

export function sampleWorld() {
  const store = new MemoryStore();
  const jira = new FakeJira();
  const register = new Register(store, defaults, counterIds());
  const sample = sampleApi({ register, store, jira, data: SAMPLE, now: () => new Date('2026-12-18T02:00:00Z') });
  const panel = panelApi({ register, answers: new AnswersStore(store), parsing: parseReportParsing(parsingConfig), fetchWorkItem: jira.fetchWorkItem });
  return { store, jira, register, sample, panel };
}

/** One row per sample report, in file order, as the panel shows it right after "Load sample". */
export async function sampleDecisions(locale: SampleLocale): Promise<SampleDecisionRow[]> {
  const { sample, panel } = sampleWorld();
  const loaded = await sample.load({ projectKey: 'SV', locale });
  if (!loaded.ok || !loaded.state.loaded) throw new Error(`sample did not load: ${JSON.stringify(loaded)}`);
  const t = messagesFor(locale) as Record<string, string>;
  const rows: SampleDecisionRow[] = [];
  for (const [i, key] of loaded.state.loaded.workItems.entries()) {
    const r = await panel.getPanel(key);
    if (!r.ok) throw new Error(`${key}: ${r.error}`);
    const res = r.view.result;
    const detail = res.missingEvidence.length > 0
      ? res.missingEvidence.map((id) => t[`evidence.${id}`] ?? id)
      : res.missingInformation.map((id) => t[`missing.${id}`] ?? id);
    rows.push({ ref: SAMPLE.reports[i]!.ref, summary: r.view.summary, serial: res.serialNumber, decision: res.decision, detail });
  }
  return rows;
}
