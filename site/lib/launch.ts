// The public switch, as pure functions (no Next, no Node imports) so `npm test` checks them without a server.
//
// Before `publicAt` (kit.config.json) every visitor sees the holding page, noindex. A reviewer who opened
// `/?preview=<token>` once carries a cookie and sees the full site. From `publicAt` on, everyone sees the full site
// and search engines may index it. Nothing is redeployed: the switch is the clock.

export type Mode = "holding" | "preview" | "public";

export const PREVIEW_PARAM = "preview";
export const PREVIEW_COOKIE = "sunclaim_preview";

/** True from the moment `publicAt` is reached. A missing or unreadable `publicAt` keeps the site on the holding page. */
export function isPublic(now: Date, publicAt: string | undefined): boolean {
  const at = publicAt ? Date.parse(publicAt) : Number.NaN;
  return Number.isFinite(at) && now.getTime() >= at;
}

/** The clock the server uses. `override` (env KIT_NOW, set only by tests or the operator) wins when it parses. */
export function clock(override: string | undefined, real: () => Date = () => new Date()): Date {
  const at = override ? Date.parse(override) : Number.NaN;
  return Number.isFinite(at) ? new Date(at) : real();
}

/** Hex SHA-256. The cookie holds the hash of the token, never the token itself. */
export async function digest(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Constant-time comparison of two equal-length strings. */
export function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Shortest token the server accepts; a shorter PREVIEW_TOKEN disables previews instead of making them guessable. */
export const TOKEN_MIN = 24;

/** Does this cookie value (a digest) open the preview? No configured token, or a short one, means no preview at all. */
export async function previewOpen(cookie: string | undefined, token: string | undefined): Promise<boolean> {
  if (!cookie || !token || token.length < TOKEN_MIN) return false;
  return same(cookie, await digest(token));
}

/** Which page a request gets. */
export async function mode(input: { now: Date; publicAt: string | undefined; cookie: string | undefined; token: string | undefined }): Promise<Mode> {
  if (isPublic(input.now, input.publicAt)) return "public";
  return (await previewOpen(input.cookie, input.token)) ? "preview" : "holding";
}

/** BCP 47 tag per site language, for dates. */
const DATE_LOCALE: Record<string, string> = { en: "en-GB", ms: "ms-MY" };

/** The launch moment in words: `day` ("22 December") for headings, `date` (weekday, time and zone) for sentences. */
export function launchWords(publicAt: string, locale: string, timeZone: string): { day: string; date: string } {
  const at = new Date(publicAt);
  const tag = DATE_LOCALE[locale] ?? locale;
  const day = new Intl.DateTimeFormat(tag, { day: "numeric", month: "long", timeZone }).format(at);
  const date = new Intl.DateTimeFormat(tag, {
    weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone, timeZoneName: "short",
  }).format(at);
  return { day, date };
}
