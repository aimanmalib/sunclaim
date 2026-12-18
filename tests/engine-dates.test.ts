import { describe, expect, it } from 'vitest';
import { addMonths, daysBetween, toCalendarDate, warrantyEndsOn } from '../engine/index';

const KL = 'Asia/Kuala_Lumpur';

describe('calendar dates', () => {
  it('accepts a bare calendar date as is', () => {
    expect(toCalendarDate('2026-12-18', KL)).toBe('2026-12-18');
    expect(toCalendarDate(' 2026-12-18 ', KL)).toBe('2026-12-18');
  });

  it('rejects dates that do not exist and non-dates', () => {
    expect(toCalendarDate('2026-02-30', KL)).toBeNull();
    expect(toCalendarDate('2026-13-01', KL)).toBeNull();
    expect(toCalendarDate('18/12/2026', KL)).toBeNull();
    expect(toCalendarDate('', KL)).toBeNull();
    expect(toCalendarDate(20261218, KL)).toBeNull();
    expect(toCalendarDate('2026-12-18Tgarbage', KL)).toBeNull();
  });

  it('converts a UTC timestamp to the calendar day in the installer time zone', () => {
    // 20:00 UTC on 31 Dec is already 1 Jan in Kuala Lumpur (UTC+8).
    expect(toCalendarDate('2026-12-31T20:00:00Z', KL)).toBe('2027-01-01');
    expect(toCalendarDate('2026-12-31T20:00:00Z', 'UTC')).toBe('2026-12-31');
  });

  it('reads Jira timestamps with an offset written without a colon', () => {
    expect(toCalendarDate('2026-12-18T00:30:00.000+0800', KL)).toBe('2026-12-18');
    expect(toCalendarDate('2026-12-18T00:30:00.000+0800', 'UTC')).toBe('2026-12-17');
  });

  it('adds months and clamps to the last day of shorter months', () => {
    expect(addMonths('2025-01-31', 1)).toBe('2025-02-28');
    expect(addMonths('2024-01-31', 1)).toBe('2024-02-29');
    expect(addMonths('2025-11-15', 3)).toBe('2026-02-15');
  });

  it('ends a warranty the day before the anniversary', () => {
    expect(warrantyEndsOn('2025-03-01', 12)).toBe('2026-02-28');
    expect(warrantyEndsOn('2022-03-15', 60)).toBe('2027-03-14');
  });

  it('handles a warranty that starts on 29 February', () => {
    expect(warrantyEndsOn('2024-02-29', 12)).toBe('2025-02-27');
    expect(warrantyEndsOn('2024-02-29', 48)).toBe('2028-02-28');
  });

  it('counts whole days across a leap year', () => {
    expect(daysBetween('2024-02-28', '2024-03-01')).toBe(2);
    expect(daysBetween('2026-12-18', '2026-12-17')).toBe(-1);
  });
});
