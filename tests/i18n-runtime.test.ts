import { describe, expect, it } from 'vitest';
import { messagesFor } from '../src/i18n';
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
