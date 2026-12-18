import { describe, expect, it } from 'vitest';
import en from '../locales/en.json';
import ms from '../locales/ms.json';
import { DECISIONS, draftClaimPack, routeClaim, type FaultReport } from '../engine/index';
import { HOUSE, TERMS } from './fixtures/terms';

// HOUSE: installed 2022-03-15; workmanship until 2024-03-14, inverter TI-0001 until 2027-03-14.
const CASES: Record<(typeof DECISIONS)[number], FaultReport> = {
  manufacturer_claim: { serialNumber: 'TI-0001', reportedOn: '2025-01-09', faultCause: 'product', evidence: ['serial_photo'] },
  installer_workmanship: { serialNumber: 'TI-0001', reportedOn: '2023-06-01', faultCause: 'installation' },
  out_of_warranty: { serialNumber: 'TI-0001', reportedOn: '2028-01-01', faultCause: 'product' },
  needs_information: { serialNumber: 'TI-0001', reportedOn: '2023-06-01' },
};
const draft = (d: keyof typeof CASES, t: Record<string, string> = en) =>
  draftClaimPack({ result: routeClaim(CASES[d], HOUSE, TERMS), installation: HOUSE, issue: { key: 'SV-7', summary: 'Inverter offline' } }, t);

describe('draft claim pack', () => {
  it('drafts one message for each of the four outcomes, in both languages, with every placeholder filled', () => {
    for (const d of DECISIONS) {
      for (const t of [en, ms] as Record<string, string>[]) {
        const pack = draft(d, t);
        expect(pack.decision).toBe(d);
        expect(pack.subject + pack.body).not.toMatch(/\{\w+\}/);
        expect(pack.body).toContain('SV-7');
        expect(pack.body).toContain('TI-0001');
        expect(pack.body.split('\n').at(-1)).toBe(t['draft.footer']!.replace('{terms}', 'test terms'));
      }
    }
  });

  it('addresses a manufacturer claim to the brand and splits evidence into attached and still to attach', () => {
    const { subject, body } = draft('manufacturer_claim');
    expect(subject).toContain('Testinv');
    const attached = body.indexOf(en['draft.evidence_attached']);
    const missing = body.indexOf(en['draft.evidence_missing']);
    expect(attached).toBeGreaterThan(0);
    expect(missing).toBeGreaterThan(attached);
    expect(body.slice(attached, missing)).toContain('- serial_photo');
    expect(body.slice(missing)).toContain('- error_log');
  });

  it('lists the missing information in an information request, and no evidence sections', () => {
    const { body } = draft('needs_information');
    expect(body).toContain(en['draft.still_needed']);
    expect(body).toContain(`- ${en['missing.fault_cause']}`);
    expect(body).not.toContain(en['draft.evidence_attached']);
    expect(body).not.toContain(en['draft.evidence_missing']);
  });

  it('gives the warranty end dates the engine worked out', () => {
    const { body } = draft('out_of_warranty');
    expect(body).toContain('2027-03-14');
    expect(body).toContain('2024-03-14');
  });

  it('still drafts when the serial is unknown, without component lines', () => {
    const result = routeClaim({ serialNumber: 'XX-1', reportedOn: '2025-01-01' }, null, TERMS);
    const pack = draftClaimPack({ result, issue: { key: null } }, en);
    expect(pack.body).toContain('XX-1');
    expect(pack.body).not.toContain(en['draft.fact_site'].split(':')[0] + ':');
  });
});
