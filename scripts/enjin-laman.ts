// What the public site's /try page runs: the app's report reader, routing engine and panel wording, over the sample
// installations and reports. scripts/bina-enjin-laman.mjs bundles it into site/lib/try-engine.mjs.
import parsingConfig from '../config/report-parsing.json';
import sampleData from '../config/sample-data.json';
import termsConfig from '../config/warranty-terms.json';
import { daysBetween } from '../engine/dates';
import type { Decision } from '../engine/index';
import { extractReport, parseReportParsing } from '../engine/report-text';
import { findComponent, routeClaim, type Installation } from '../engine/route';
import { parseSampleData, sampleReportText, type SampleLocale } from '../engine/sample';
import { FAULT_CAUSES, type TermsConfig } from '../engine/terms';
import { lookup, type MessageTable } from '../engine/text';
import en from '../locales/en.json';
import ms from '../locales/ms.json';
import { panelModel } from '../src/frontend/panel/model';
import type { PanelView } from '../src/panel';
import type * as Page from '../site/lib/try-engine.mjs';

const TABLES: Record<SampleLocale, MessageTable> = { en, ms };
const terms: TermsConfig = termsConfig;
const parsing = parseReportParsing(parsingConfig);
const sample = parseSampleData(sampleData);
const register: Installation[] = sample.installations.map(({ ref, ...entry }) => ({ id: ref, ...entry }));

export const reports: typeof Page.reports = sample.reports.map((r) => ({ ref: r.ref, en: r.en.summary, ms: r.ms.summary }));

const DECISION_IDS = Object.keys(en).filter((k) => k.startsWith('decision.')).map((k) => k.slice('decision.'.length));
export const decisions: typeof Page.decisions = DECISION_IDS.map((id) => ({ id, en: lookup(en, `decision.${id}`), ms: lookup(ms, `decision.${id}`) }));

const wordsOf = (t: MessageTable) => ({
  cause: lookup(t, 'panel.cause'),
  why: lookup(t, 'panel.why'),
  installed: lookup(t, 'panel.fact.installed'),
  reported: lookup(t, 'panel.fact.reported'),
  sampleTerms: lookup(t, 'terms.sample_label'),
});
export const words: typeof Page.words = { en: wordsOf(en), ms: wordsOf(ms) };

/** The same view the Jira panel resolver returns for this report (the work item key is the sample's own ref). */
export function viewOf(ref: string, locale: SampleLocale, chosen: Page.Cause | null = null): PanelView {
  const report = sample.reports.find((r) => r.ref === ref);
  if (!report) throw new Error(`no sample report ${ref}`);
  const read = extractReport(sampleReportText(report, locale), parsing);
  const ordered = [...read.serials].sort((a, b) => Number(b.labelled) - Number(a.labelled));
  const found = ordered.find((c) => register.some((i) => findComponent(i, c.serial)));
  const installation = found ? register.find((i) => findComponent(i, found.serial)) : undefined;
  const serial = found ?? ordered.find((c) => c.labelled);
  const cause = chosen ?? read.cause;
  return {
    issueKey: ref,
    summary: report[locale].summary,
    result: routeClaim({ serialNumber: serial?.serial, reportedOn: read.reportedOn, faultCause: cause ?? 'unknown', evidence: [] }, installation, terms),
    site: installation?.site ?? null,
    causeSource: chosen ? 'panel' : read.cause ? 'report' : 'none',
    reportCause: read.cause,
    serialSource: serial ? (serial.labelled ? 'label' : 'text') : 'none',
    answers: { cause: chosen, evidence: [] },
    causes: terms.faultCauses,
    termsLabel: terms.label,
    termsSource: 'default',
  };
}

const PAYS: Partial<Record<Decision, 'product' | 'workmanship'>> = { manufacturer_claim: 'product', installer_workmanship: 'workmanship' };

export function open(ref: string, locale: SampleLocale, chosen: Page.Cause | null = null): Page.Opened {
  const t = TABLES[locale];
  const view = viewOf(ref, locale, chosen);
  const model = panelModel(view, t);
  const { result } = view;
  const fact = (name: string) => {
    const label = lookup(t, `panel.fact.${name}`);
    return { label, value: model.facts.find((f) => f.label === label)?.value ?? '' };
  };

  let timeline: Page.Opened['timeline'] = null;
  const start = result.warrantyStart;
  if (start && result.reportedOn) {
    const days = (date: string | null) => (date ? daysBetween(start, date) : 0);
    const last = Math.max(1, days(result.reportedOn), days(result.product.endsOn), days(result.workmanship.endsOn));
    timeline = {
      installed: fact('installed').value,
      reported: fact('reported').value,
      at: days(result.reportedOn) / last,
      warranties: (['product', 'workmanship'] as const).map((id) => ({
        id,
        ...fact(id),
        active: result[id].status === 'active',
        pays: PAYS[result.decision] === id,
        to: days(result[id].endsOn) / last,
      })),
    };
  }
  const waiting = model.stillNeeded.length > 0;
  const onTimeline = new Set(['installed', 'reported', 'product', 'workmanship'].map((name) => fact(name).label));
  const report = sample.reports.find((r) => r.ref === ref)!;
  return {
    ref,
    summary: view.summary,
    lines: report[locale].lines,
    cause: result.faultCause,
    causes: FAULT_CAUSES.map((id) => ({ id, label: lookup(t, `cause.${id}`) })),
    reportCause: view.reportCause && lookup(t, `cause.${view.reportCause}`),
    decision: model.decision,
    decisionLabel: model.decisionLabel,
    headline: model.headline,
    facts: model.facts.filter((f) => !onTimeline.has(f.label)),
    timeline,
    reasons: model.reasons,
    missing: waiting ? model.stillNeeded : model.evidence.map((e) => e.label),
    missingLabel: lookup(t, waiting ? 'panel.still_needed' : 'panel.evidence'),
  };
}
