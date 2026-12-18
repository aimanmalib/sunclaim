// What the service team told the panel about one work item: the fault cause (when the text does not say) and which
// evidence is already attached. Stored in the Forge KVS under report:<ISSUE-KEY> (docs/decisions/0016).
import { FAULT_CAUSES, type FaultCause } from '../engine/terms';
import type { KeyValueStore } from './storage';

export const ANSWERS_PREFIX = 'report:';

export interface ReportAnswers {
  /** null = use what the report text says. */
  cause: FaultCause | null;
  evidence: string[];
}

export const NO_ANSWERS: ReportAnswers = { cause: null, evidence: [] };

/** Keeps only a known cause and known, distinct evidence ids. */
export function cleanAnswers(raw: unknown, knownEvidence: string[]): ReportAnswers {
  const o = (raw ?? {}) as Record<string, unknown>;
  const cause = typeof o.cause === 'string' && (FAULT_CAUSES as readonly string[]).includes(o.cause) ? (o.cause as FaultCause) : null;
  const known = new Set(knownEvidence);
  const evidence = Array.isArray(o.evidence) ? [...new Set(o.evidence.filter((e): e is string => typeof e === 'string' && known.has(e)))] : [];
  return { cause, evidence };
}

const issueKeyOk = (k: string) => /^[A-Z][A-Z0-9_]*-\d+$/.test(k);

export class AnswersStore {
  constructor(private readonly store: KeyValueStore) {}

  async get(issueKey: string, knownEvidence: string[]): Promise<ReportAnswers> {
    if (!issueKeyOk(issueKey)) return NO_ANSWERS;
    const raw = await this.store.get(ANSWERS_PREFIX + issueKey);
    return raw ? cleanAnswers(raw, knownEvidence) : NO_ANSWERS;
  }

  async set(issueKey: string, raw: unknown, knownEvidence: string[]): Promise<ReportAnswers> {
    if (!issueKeyOk(issueKey)) throw new Error('invalid work item key');
    const answers = cleanAnswers(raw, knownEvidence);
    await this.store.set(ANSWERS_PREFIX + issueKey, answers);
    return answers;
  }
}
