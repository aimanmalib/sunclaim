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

export { format } from '../engine/text';
