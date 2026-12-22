// Types of the generated try-engine.mjs. scripts/enjin-laman.ts is checked against them.
export type Cause = "product" | "installation" | "unknown";
export type Warranty = { id: "product" | "workmanship"; label: string; value: string; active: boolean; pays: boolean; to: number };
export type Opened = {
  ref: string;
  summary: string;
  lines: string[];
  /** The cause in use: the visitor's choice, otherwise what the report text says. */
  cause: Cause;
  causes: { id: Cause; label: string }[];
  /** The cause the report text itself names, in the app's words; null when it names none. */
  reportCause: string | null;
  decision: string;
  decisionLabel: string;
  headline: string;
  facts: { label: string; value: string }[];
  /** Positions (0 to 1) run from the install date to the last date shown. */
  timeline: { installed: string; reported: string; at: number; warranties: Warranty[] } | null;
  reasons: string[];
  /** Evidence the claim still needs, or the information needed before a decision. */
  missing: string[];
  missingLabel: string;
};
export const reports: { ref: string; en: string; ms: string }[];
export const decisions: { id: string; en: string; ms: string }[];
export const words: Record<"en" | "ms", { cause: string; why: string; installed: string; reported: string; sampleTerms: string }>;
export function open(ref: string, locale: "en" | "ms", chosen?: Cause | null): Opened;
