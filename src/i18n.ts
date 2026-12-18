// Picks the message table for a user locale. Every string lives in locales/*.json; code only chooses.
import en from '../locales/en.json';
import ms from '../locales/ms.json';

export type Messages = typeof en;
const TABLES: Record<string, Messages> = { en, ms };

/** Maps an Atlassian locale such as "ms-MY" or "en_US" to a table; unknown locales fall back to English. */
export function messagesFor(locale: string | undefined | null): Messages {
  const lang = (locale ?? '').toLowerCase().split(/[-_]/)[0] ?? '';
  return TABLES[lang] ?? en;
}

/** Fills "{name}" placeholders; a placeholder without a value is left as written so the gap is visible. */
export function format(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}
