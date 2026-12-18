// Draft edits to the warranty terms on the admin page, kept pure so they are unit-tested. The server validates the
// whole draft again with parseTermsConfig before saving.
import { brandKey, type ProductTerms, type TermsConfig } from '../../../engine/terms';

export interface TermRowInput {
  componentType: string;
  brand: string;
  months: string;
  evidence: string[];
}

export type TermRowProblem = 'row_brand_missing' | 'row_months_invalid' | 'row_repeated';
export type TermRowCheck = { ok: true; row: ProductTerms } | { ok: false; problems: TermRowProblem[] };

export const MAX_MONTHS = 600;

/** Parses a typed month count: whole number 0–600, nothing else (no "10.5", no "12 months"). */
export function parseMonths(raw: string): number | null {
  const s = raw.trim();
  if (!/^\d+$/.test(s)) return null;
  const n = Number(s);
  return n <= MAX_MONTHS ? n : null;
}

export function emptyRow(config: TermsConfig): TermRowInput {
  return { componentType: config.componentTypes[0] ?? '', brand: '', months: '', evidence: [] };
}

export function rowInput(term: ProductTerms): TermRowInput {
  return { componentType: term.componentType, brand: term.brand, months: String(term.productMonths), evidence: [...term.evidence] };
}

/** Checks one row; `editing` is the index being replaced (a row may keep its own type × brand). */
export function checkRow(config: TermsConfig, input: TermRowInput, editing: number | null): TermRowCheck {
  const problems: TermRowProblem[] = [];
  const brand = input.brand.trim();
  const productMonths = parseMonths(input.months);
  if (!brand) problems.push('row_brand_missing');
  if (productMonths === null) problems.push('row_months_invalid');
  const key = brandKey(input.componentType, brand);
  if (brand && config.terms.some((t, i) => i !== editing && brandKey(t.componentType, t.brand) === key)) problems.push('row_repeated');
  if (problems.length > 0 || productMonths === null) return { ok: false, problems };
  // Evidence keeps the order of the config's evidence list, whatever order the boxes were ticked in.
  const evidence = config.evidence.filter((id) => input.evidence.includes(id));
  return { ok: true, row: { componentType: input.componentType, brand, productMonths, evidence } };
}

export function putRow(config: TermsConfig, row: ProductTerms, editing: number | null): TermsConfig {
  const terms = editing === null ? [...config.terms, row] : config.terms.map((t, i) => (i === editing ? row : t));
  return { ...config, terms };
}

export function removeRow(config: TermsConfig, index: number): TermsConfig {
  return { ...config, terms: config.terms.filter((_, i) => i !== index) };
}

/** Applies the workmanship fields; null when the month count is not a whole number 0–600. */
export function setWorkmanship(config: TermsConfig, monthsText: string, evidence: string[]): TermsConfig | null {
  const n = parseMonths(monthsText);
  if (n === null) return null;
  return { ...config, workmanship: { months: n, evidence: config.evidence.filter((id) => evidence.includes(id)) } };
}

export function toggle(list: string[], id: string, on: boolean): string[] {
  return on ? (list.includes(id) ? list : [...list, id]) : list.filter((v) => v !== id);
}
