// Sample data (config/sample-data.json): fictional installations and fault reports that the admin page can load
// into a site with one click, and that docs/JUDGES.md is generated from. Pure; the app stores and creates them.
import type { Decision } from './index';

export const SAMPLE_LOCALES = ['en', 'ms'] as const;
export type SampleLocale = (typeof SAMPLE_LOCALES)[number];

export interface SampleInstallation {
  ref: string;
  site: string;
  installedOn: string;
  workmanshipMonths?: number;
  components: { type: string; brand: string; model?: string; serialNumber: string }[];
}

export interface SampleReportText {
  summary: string;
  /** Description lines; labelled lines ("Serial number: …") are read by the work item panel. */
  lines: string[];
}

export interface SampleReport {
  ref: string;
  en: SampleReportText;
  ms: SampleReportText;
}

export interface SampleData {
  installations: SampleInstallation[];
  reports: SampleReport[];
}

export class SampleDataError extends Error {
  constructor(readonly problems: string[]) {
    super(`Invalid sample data: ${problems.join('; ')}`);
  }
}

const str = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

function reportText(raw: unknown, where: string, problems: string[]): SampleReportText {
  const o = (raw ?? {}) as Record<string, unknown>;
  if (!str(o.summary)) problems.push(`${where}.summary is missing`);
  const lines = Array.isArray(o.lines) && o.lines.every(str) ? (o.lines as string[]) : [];
  if (lines.length === 0) problems.push(`${where}.lines must be a non-empty list of text`);
  return { summary: str(o.summary) ? o.summary : '', lines };
}

/** Checks the shape of the sample file. Installation fields are checked again by the register when loaded. */
export function parseSampleData(raw: unknown): SampleData {
  const o = (raw ?? {}) as Record<string, unknown>;
  const problems: string[] = [];
  const insts = Array.isArray(o.installations) ? o.installations : [];
  const reps = Array.isArray(o.reports) ? o.reports : [];
  if (insts.length === 0) problems.push('installations must be a non-empty list');
  if (reps.length === 0) problems.push('reports must be a non-empty list');
  const refs = new Set<string>();
  const installations = insts.map((r, i) => {
    const e = (r ?? {}) as Record<string, unknown>;
    if (!str(e.ref) || refs.has(e.ref)) problems.push(`installations[${i}].ref must be unique text`);
    else refs.add(e.ref);
    if (!Array.isArray(e.components) || e.components.length === 0) problems.push(`installations[${i}].components is empty`);
    return e as unknown as SampleInstallation;
  });
  const reports = reps.map((r, i) => {
    const e = (r ?? {}) as Record<string, unknown>;
    if (!str(e.ref) || refs.has(e.ref)) problems.push(`reports[${i}].ref must be unique text`);
    else refs.add(e.ref);
    return { ref: String(e.ref ?? ''), en: reportText(e.en, `reports[${i}].en`, problems), ms: reportText(e.ms, `reports[${i}].ms`, problems) };
  });
  if (problems.length > 0) throw new SampleDataError(problems);
  return { installations, reports };
}

/** The language a sample is loaded in: the admin's own when the file has it, otherwise English. */
export function sampleLocale(locale: unknown): SampleLocale {
  const lang = typeof locale === 'string' ? locale.toLowerCase().split(/[-_]/)[0] : '';
  return (SAMPLE_LOCALES as readonly string[]).includes(lang ?? '') ? (lang as SampleLocale) : 'en';
}

/** The work item text the panel reads: summary first, then the description lines. */
export function sampleReportText(report: SampleReport, locale: SampleLocale): string {
  const t = report[locale];
  return [t.summary, ...t.lines].join('\n');
}

export interface SampleDecisionRow {
  ref: string;
  summary: string;
  serial: string | null;
  decision: Decision;
  /** Shown in the table: the claim's missing evidence, or the information the panel still needs. */
  detail: string[];
}

/** Markdown table of the decisions the sample reports should give; docs/JUDGES.md embeds it. */
export function renderSampleTable(rows: SampleDecisionRow[], decisionLabel: (d: Decision) => string): string {
  const cell = (s: string) => s.replace(/\|/g, '\\|');
  const lines = [
    '| Sample report | Serial number | Decision you should see | Still missing |',
    '|---|---|---|---|',
    ...rows.map((r) =>
      `| ${r.ref}: ${cell(r.summary)} | ${r.serial ?? '—'} | **${decisionLabel(r.decision)}** | ${r.detail.length ? r.detail.map(cell).join(', ') : '—'} |`,
    ),
  ];
  return lines.join('\n');
}
