// Reads a fault report written as free text (a Jira work item summary and description). Deterministic and conservative:
// a fault cause or report date is taken only from a labelled line ("Cause: installation"); serial numbers come from a
// labelled line first, then from any serial-shaped word, which the caller checks against the installation register.
// The labels and words are data (config/report-parsing.json), so an installer can add their own wording.
import { FAULT_CAUSES, type FaultCause } from './terms';
import { normaliseSerial } from './route';

export interface ReportParsing {
  labels: { serial: string[]; cause: string[]; reported: string[] };
  causeWords: Record<FaultCause, string[]>;
  serialPattern: string;
  maxSerialCandidates: number;
}

export interface SerialCandidate {
  serial: string;
  /** True when the serial came from a labelled line such as "Serial number: …". */
  labelled: boolean;
}

export interface ExtractedReport {
  serials: SerialCandidate[];
  cause: FaultCause | null;
  /** "YYYY-MM-DD" from a labelled line, or null (the caller then uses the work item's created date). */
  reportedOn: string | null;
}

export class ReportParsingError extends Error {
  constructor(readonly problems: string[]) {
    super(`invalid report parsing config: ${problems.join('; ')}`);
    this.name = 'ReportParsingError';
  }
}

const words = (v: unknown): v is string[] => Array.isArray(v) && v.length > 0 && v.every((s) => typeof s === 'string' && s.trim().length > 0);

/** Validates config/report-parsing.json; throws ReportParsingError listing every problem. */
export function parseReportParsing(raw: unknown): ReportParsing {
  const o = (raw ?? {}) as Record<string, unknown>;
  const problems: string[] = [];
  const labels = (o.labels ?? {}) as Record<string, unknown>;
  for (const k of ['serial', 'cause', 'reported']) if (!words(labels[k])) problems.push(`labels.${k} must be a list of words`);
  const causeWords = (o.causeWords ?? {}) as Record<string, unknown>;
  for (const c of FAULT_CAUSES) if (!words(causeWords[c])) problems.push(`causeWords.${c} must be a list of words`);
  if (typeof o.serialPattern !== 'string') problems.push('serialPattern must be a regular expression');
  else {
    try {
      new RegExp(o.serialPattern);
    } catch {
      problems.push('serialPattern must be a regular expression');
    }
  }
  const max = o.maxSerialCandidates;
  if (typeof max !== 'number' || !Number.isInteger(max) || max < 1 || max > 100) problems.push('maxSerialCandidates must be 1–100');
  if (problems.length > 0) throw new ReportParsingError(problems);
  return o as unknown as ReportParsing;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/** Values of lines "<label>: value" (also "=", "-" and bullet or bold markers), in text order. */
export function labelledValues(text: string, labels: string[]): string[] {
  const sorted = [...labels].map((l) => l.trim()).sort((a, b) => b.length - a.length).map(escape);
  const line = new RegExp(`^[\\s*_#>•-]*(?:${sorted.join('|')})[\\s*_]*[:：=–-]\\s*(.+?)\\s*$`, 'i');
  const out: string[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const m = line.exec(raw);
    if (m?.[1]) out.push(m[1].replace(/[*_]+$/, '').trim());
  }
  return out;
}

/** The cause named first in a value, by the configured words; null when no word matches. */
export function causeFromValue(value: string, causeWords: Record<FaultCause, string[]>): FaultCause | null {
  let best: { at: number; len: number; cause: FaultCause } | null = null;
  for (const cause of FAULT_CAUSES) {
    for (const w of causeWords[cause]) {
      const m = new RegExp(`(?:^|[^\\p{L}])(${escape(w.trim())})(?![\\p{L}])`, 'iu').exec(value);
      if (!m) continue;
      const at = m.index + m[0].length - m[1]!.length;
      if (!best || at < best.at || (at === best.at && m[1]!.length > best.len)) best = { at, len: m[1]!.length, cause };
    }
  }
  return best?.cause ?? null;
}

const hasLetterAndDigit = (s: string) => /[A-Za-z]/.test(s) && /\d/.test(s);

export function extractReport(text: string, parsing: ReportParsing): ExtractedReport {
  const body = typeof text === 'string' ? text : '';
  const shape = new RegExp(`^${parsing.serialPattern}$`);
  // No lookbehind: the engine also runs in older Safari on the public site.
  const tokens = (s: string) =>
    [...s.matchAll(new RegExp(`(?:^|[^A-Za-z0-9-])(${parsing.serialPattern})(?![A-Za-z0-9-])`, 'g'))].map((m) => m[1]!);
  const serials: SerialCandidate[] = [];
  const seen = new Set<string>();
  const add = (raw: string, labelled: boolean) => {
    const serial = normaliseSerial(raw);
    if (!serial || seen.has(serial) || serials.length >= parsing.maxSerialCandidates) return;
    seen.add(serial);
    serials.push({ serial, labelled });
  };
  for (const v of labelledValues(body, parsing.labels.serial)) {
    const first = tokens(v)[0];
    add(first ?? (shape.test(v.replace(/\s+/g, '')) ? v : ''), true);
  }
  for (const t of tokens(body)) if (hasLetterAndDigit(t)) add(t, false);

  let cause: FaultCause | null = null;
  for (const v of labelledValues(body, parsing.labels.cause)) {
    cause = causeFromValue(v, parsing.causeWords);
    if (cause) break;
  }
  let reportedOn: string | null = null;
  for (const v of labelledValues(body, parsing.labels.reported)) {
    const m = /\b(\d{4}-\d{2}-\d{2})\b/.exec(v);
    if (m) {
      reportedOn = m[1]!;
      break;
    }
  }
  return { serials, cause, reportedOn };
}
