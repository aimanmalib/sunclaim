import { describe, expect, it } from 'vitest';
import { format, messagesFor } from '../src/i18n';
import { MISSING_INFORMATION, REASON_CODES } from '../engine/index';
import en from '../locales/en.json';
import ms from '../locales/ms.json';

describe('messagesFor', () => {
  it('maps Atlassian locales to a table', () => {
    expect(messagesFor('ms-MY')).toBe(ms);
    expect(messagesFor('ms_MY')).toBe(ms);
    expect(messagesFor('en-GB')).toBe(en);
  });
  it('falls back to English for unknown or missing locales', () => {
    expect(messagesFor('fr-FR')).toBe(en);
    expect(messagesFor(undefined)).toBe(en);
    expect(messagesFor('')).toBe(en);
  });
});

describe('engine strings', () => {
  it('has a sentence for every reason and a label for every missing item, in every locale', () => {
    for (const messages of [en, ms] as Record<string, string>[]) {
      for (const code of REASON_CODES) expect(messages[`reason.${code}`], code).toBeTruthy();
      for (const item of MISSING_INFORMATION) expect(messages[`missing.${item}`], item).toBeTruthy();
    }
  });

  it('uses the same placeholders in English and Malay', () => {
    const names = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of Object.keys(en) as (keyof typeof en)[]) expect(names(ms[key]), key).toEqual(names(en[key]));
  });
});

describe('format', () => {
  it('fills placeholders and leaves unknown ones visible', () => {
    expect(format('ends on {endsOn} ({months} months)', { endsOn: '2027-03-14', months: 60 })).toBe('ends on 2027-03-14 (60 months)');
    expect(format('serial {serial}')).toBe('serial {serial}');
  });
});
