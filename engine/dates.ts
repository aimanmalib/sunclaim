// Calendar dates for warranty arithmetic. A warranty runs on calendar days, so the engine works on "YYYY-MM-DD"
// strings and converts timestamps to the site's calendar day (time zone from config) before comparing.

const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

function isValidDay(y: number, m: number, d: number): boolean {
  if (m < 1 || m > 12 || d < 1) return false;
  return d <= daysInMonth(y, m);
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

function pad(n: number, width = 2): string {
  return String(n).padStart(width, '0');
}

function fromParts(y: number, m: number, d: number): string {
  return `${pad(y, 4)}-${pad(m)}-${pad(d)}`;
}

function parts(date: string): [number, number, number] {
  const m = DATE_ONLY.exec(date);
  if (!m) throw new Error(`not a calendar date: ${date}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

/**
 * Converts input to a calendar date in `timeZone`. A bare "YYYY-MM-DD" is taken as already being a calendar day;
 * a timestamp (for example Jira's "2026-12-18T09:30:00.000+0800") is converted to the day it falls on in `timeZone`.
 * Returns null for anything that is not a real date.
 */
export function toCalendarDate(input: unknown, timeZone: string): string | null {
  if (typeof input !== 'string') return null;
  const s = input.trim();
  if (!s) return null;
  const only = DATE_ONLY.exec(s);
  if (only) {
    const [y, m, d] = [Number(only[1]), Number(only[2]), Number(only[3])];
    return isValidDay(y, m, d) ? s : null;
  }
  if (!/^\d{4}-\d{2}-\d{2}T/.test(s)) return null;
  // Jira writes offsets without a colon (+0800); Date.parse needs +08:00.
  const iso = s.replace(/([+-]\d{2})(\d{2})$/, '$1:$2');
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
  return fmt.format(new Date(ms));
}

/** Adds calendar months; a day that does not exist in the target month is clamped (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(date: string, months: number): string {
  const [y, m, d] = parts(date);
  const total = y * 12 + (m - 1) + months;
  const ty = Math.floor(total / 12);
  const tm = (total % 12) + 1;
  return fromParts(ty, tm, Math.min(d, daysInMonth(ty, tm)));
}

export function addDays(date: string, days: number): string {
  const [y, m, d] = parts(date);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return fromParts(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: string, to: string): number {
  const [y1, m1, d1] = parts(from);
  const [y2, m2, d2] = parts(to);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

/**
 * Last calendar day a warranty of `months` starting on `start` still covers. A 12-month warranty from 2025-03-01
 * covers up to and including 2026-02-28; on 2026-03-01 it has expired.
 */
export function warrantyEndsOn(start: string, months: number): string {
  return addDays(addMonths(start, months), -1);
}
