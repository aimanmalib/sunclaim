// Message templates: every user-facing sentence lives in locales/*.json; code only fills placeholders.

/** A message table such as locales/en.json. */
export type MessageTable = Record<string, string>;

/** Fills "{name}" placeholders; a placeholder without a value is left as written so the gap is visible. */
export function format(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (whole, name: string) => (name in params ? String(params[name]) : whole));
}

/** Looks up a key built at run time ("component.panel"); an unknown key returns the fallback so the gap is visible. */
export function lookup(t: MessageTable, key: string, fallback = key): string {
  return t[key] ?? fallback;
}
