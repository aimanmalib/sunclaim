import { describe, expect, it } from 'vitest';
import defaults from '../config/warranty-terms.json';
import en from '../locales/en.json';
import ms from '../locales/ms.json';
import { FAULT_CAUSES, TermsConfigError, findProductTerms, parseTermsConfig } from '../engine/index';
import { TERMS } from './fixtures/terms';

const raw = () => structuredClone(defaults) as Record<string, any>;
const problemsOf = (input: unknown): string[] => {
  try {
    parseTermsConfig(input);
    return [];
  } catch (e) {
    expect(e).toBeInstanceOf(TermsConfigError);
    return (e as TermsConfigError).problems;
  }
};

describe('default warranty terms (config/warranty-terms.json)', () => {
  it('parse without problems and are labelled as sample terms', () => {
    const cfg = parseTermsConfig(defaults);
    expect(cfg.label.toLowerCase()).toContain('sample terms');
    expect(cfg.terms.length).toBeGreaterThan(0);
  });

  it('cover every component type with at least one brand', () => {
    const cfg = parseTermsConfig(defaults);
    for (const type of cfg.componentTypes) expect(cfg.terms.some((t) => t.componentType === type), type).toBe(true);
  });

  it('have a label in every locale for every evidence id, component type and fault cause', () => {
    const cfg = parseTermsConfig(defaults);
    for (const messages of [en, ms] as Record<string, string>[]) {
      for (const id of cfg.evidence) expect(messages[`evidence.${id}`], id).toBeTruthy();
      for (const type of cfg.componentTypes) expect(messages[`component.${type}`], type).toBeTruthy();
      for (const cause of FAULT_CAUSES) expect(messages[`cause.${cause}`], cause).toBeTruthy();
    }
  });
});

describe('parseTermsConfig', () => {
  it('rejects a non-object', () => {
    expect(problemsOf(null)).toEqual(['terms must be an object']);
  });

  it('rejects an unknown time zone', () => {
    const c = raw();
    c.timeZone = 'Mars/Olympus';
    expect(problemsOf(c)).toContain('timeZone must be an IANA time zone');
  });

  it('rejects evidence that is not in the evidence list', () => {
    const c = raw();
    c.terms[0].evidence = ['drone_video'];
    expect(problemsOf(c).join()).toContain('unknown evidence "drone_video"');
  });

  it('rejects a repeated component type × brand, ignoring case', () => {
    const c = raw();
    c.terms.push({ ...c.terms[0], brand: ` ${c.terms[0].brand.toUpperCase()} ` });
    expect(problemsOf(c).join()).toContain('repeats');
  });

  it('rejects periods that are not whole months', () => {
    const c = raw();
    c.terms[0].productMonths = 12.5;
    c.workmanship.months = -1;
    const problems = problemsOf(c).join();
    expect(problems).toContain('terms[0].productMonths');
    expect(problems).toContain('workmanship.months');
  });

  it('rejects a component type that is not listed and a fault cause the engine does not know', () => {
    const c = raw();
    c.terms[0].componentType = 'roof';
    c.faultCauses = [...c.faultCauses, 'weather'];
    const problems = problemsOf(c).join();
    expect(problems).toContain('terms[0].componentType');
    expect(problems).toContain('unknown cause "weather"');
  });

  it('reports every problem at once', () => {
    expect(problemsOf({}).length).toBeGreaterThanOrEqual(5);
  });
});

describe('findProductTerms', () => {
  it('matches type and brand ignoring case and surrounding spaces', () => {
    expect(findProductTerms(TERMS, 'Panel', ' testpanel ')?.productMonths).toBe(120);
  });

  it('returns null when no terms are set or the brand is empty', () => {
    expect(findProductTerms(TERMS, 'battery', 'Nobrand')).toBeNull();
    expect(findProductTerms(TERMS, 'panel', '')).toBeNull();
  });
});
