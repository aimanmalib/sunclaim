import { describe, expect, it } from 'vitest';
import { DECISIONS, isDecision } from '../engine/index';

describe('engine decisions', () => {
  it('has four distinct outcomes', () => {
    expect(DECISIONS).toHaveLength(4);
    expect(new Set(DECISIONS).size).toBe(DECISIONS.length);
  });

  it('recognises only known outcomes', () => {
    expect(DECISIONS.every(isDecision)).toBe(true);
    expect(isDecision('submit_claim')).toBe(false);
    expect(isDecision(undefined)).toBe(false);
  });

  it('has a label for every outcome in every locale', async () => {
    for (const locale of ['en', 'ms']) {
      const messages = (await import(`../locales/${locale}.json`)).default as Record<string, string>;
      for (const decision of DECISIONS) {
        expect(messages[`decision.${decision}`], `${locale}: decision.${decision}`).toBeTruthy();
      }
    }
  });
});
