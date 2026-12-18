// Warranty terms: the shape of config/warranty-terms.json (and of the admin override in storage), its validation,
// and the lookup by component type × brand. No values live here; the defaults are in config/.

export interface ProductTerms {
  componentType: string;
  brand: string;
  /** Length of the manufacturer's product warranty, in calendar months from the warranty start date. */
  productMonths: number;
  /** Evidence ids the manufacturer asks for with a claim, in the order they are shown. */
  evidence: string[];
}

export interface WorkmanshipTerms {
  /** Length of the installer's workmanship warranty, in calendar months from the install date. */
  months: number;
  evidence: string[];
}

export interface TermsConfig {
  /** Shown wherever the terms are shown, e.g. "sample terms". */
  label: string;
  note?: string;
  /** IANA time zone of the installer; timestamps are converted to calendar days in this zone. */
  timeZone: string;
  componentTypes: string[];
  faultCauses: string[];
  evidence: string[];
  workmanship: WorkmanshipTerms;
  terms: ProductTerms[];
}

export class TermsConfigError extends Error {
  constructor(readonly problems: string[]) {
    super(`invalid warranty terms: ${problems.join('; ')}`);
    this.name = 'TermsConfigError';
  }
}

/** The engine understands exactly these fault causes; config may not invent new ones. */
export const FAULT_CAUSES = ['product', 'installation', 'unknown'] as const;
export type FaultCause = (typeof FAULT_CAUSES)[number];

const isText = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;
const isMonths = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= 600;

export function brandKey(componentType: string, brand: string): string {
  return `${componentType.trim().toLowerCase()}|${brand.trim().toLowerCase()}`;
}

function validTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

function textList(v: unknown, where: string, problems: string[]): string[] {
  if (!Array.isArray(v) || !v.every(isText)) {
    problems.push(`${where} must be a list of non-empty strings`);
    return [];
  }
  return v.map((s) => s.trim());
}

function evidenceList(v: unknown, where: string, known: Set<string>, problems: string[]): string[] {
  const list = textList(v, where, problems);
  for (const id of list) if (!known.has(id)) problems.push(`${where} names unknown evidence "${id}"`);
  if (new Set(list).size !== list.length) problems.push(`${where} lists the same evidence twice`);
  return list;
}

/** Checks raw JSON (default config or admin edit) and returns typed terms, or throws TermsConfigError listing every problem. */
export function parseTermsConfig(raw: unknown): TermsConfig {
  const problems: string[] = [];
  const o = (raw ?? {}) as Record<string, unknown>;
  if (typeof raw !== 'object' || raw === null) throw new TermsConfigError(['terms must be an object']);
  if (!isText(o.label)) problems.push('label must be a non-empty string');
  if (!isText(o.timeZone) || !validTimeZone(o.timeZone)) problems.push('timeZone must be an IANA time zone');
  const componentTypes = textList(o.componentTypes, 'componentTypes', problems);
  const faultCauses = textList(o.faultCauses, 'faultCauses', problems);
  for (const c of faultCauses) if (!(FAULT_CAUSES as readonly string[]).includes(c)) problems.push(`faultCauses names unknown cause "${c}"`);
  const evidence = textList(o.evidence, 'evidence', problems);
  const known = new Set(evidence);

  const w = (o.workmanship ?? {}) as Record<string, unknown>;
  if (!isMonths(w.months)) problems.push('workmanship.months must be a whole number of months (0–600)');
  const wEvidence = evidenceList(w.evidence, 'workmanship.evidence', known, problems);

  const terms: ProductTerms[] = [];
  const seen = new Set<string>();
  if (!Array.isArray(o.terms)) problems.push('terms must be a list');
  for (const [i, t] of (Array.isArray(o.terms) ? o.terms : []).entries()) {
    const e = (t ?? {}) as Record<string, unknown>;
    const where = `terms[${i}]`;
    if (!isText(e.componentType) || !componentTypes.includes(e.componentType.trim())) {
      problems.push(`${where}.componentType must be one of componentTypes`);
      continue;
    }
    if (!isText(e.brand)) {
      problems.push(`${where}.brand must be a non-empty string`);
      continue;
    }
    if (!isMonths(e.productMonths)) problems.push(`${where}.productMonths must be a whole number of months (0–600)`);
    const key = brandKey(e.componentType, e.brand);
    if (seen.has(key)) problems.push(`${where} repeats ${e.componentType} × ${e.brand}`);
    seen.add(key);
    terms.push({
      componentType: e.componentType.trim(),
      brand: e.brand.trim(),
      productMonths: e.productMonths as number,
      evidence: evidenceList(e.evidence, `${where}.evidence`, known, problems),
    });
  }
  if (problems.length > 0) throw new TermsConfigError(problems);
  return {
    label: (o.label as string).trim(),
    ...(isText(o.note) ? { note: o.note.trim() } : {}),
    timeZone: (o.timeZone as string).trim(),
    componentTypes,
    faultCauses,
    evidence,
    workmanship: { months: w.months as number, evidence: wEvidence },
    terms,
  };
}

/** Product terms for a component type × brand (case and surrounding spaces ignored), or null when none are set. */
export function findProductTerms(config: TermsConfig, componentType: string, brand: string): ProductTerms | null {
  if (!isText(componentType) || !isText(brand)) return null;
  const key = brandKey(componentType, brand);
  return config.terms.find((t) => brandKey(t.componentType, t.brand) === key) ?? null;
}
