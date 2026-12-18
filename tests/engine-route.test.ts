import { describe, expect, it } from 'vitest';
import { DECISIONS, decide, findComponent, normaliseCause, routeClaim, type FaultReport } from '../engine/index';
import { HOUSE, TERMS } from './fixtures/terms';

const route = (report: FaultReport, installation = HOUSE) => routeClaim(report, installation, TERMS);
const codes = (r: ReturnType<typeof route>) => r.reasons.map((x) => x.code);

describe('routeClaim: information that must be present first', () => {
  it('needs a serial number', () => {
    const r = route({ reportedOn: '2023-05-01', faultCause: 'product' });
    expect(r.decision).toBe('needs_information');
    expect(r.missingInformation).toEqual(['serial_number']);
    expect(codes(r)).toEqual(['serial_missing']);
  });

  it('needs the serial number to be in the register', () => {
    const r = route({ serialNumber: 'XX-9999', reportedOn: '2023-05-01', faultCause: 'product' });
    expect(r.decision).toBe('needs_information');
    expect(r.missingInformation).toEqual(['installation_record']);
    expect(r.reasons[0]).toEqual({ code: 'serial_not_registered', params: { serial: 'XX-9999' } });
  });

  it('treats a missing installation like an unknown serial', () => {
    const r = routeClaim({ serialNumber: 'TP-0001', reportedOn: '2023-05-01' }, null, TERMS);
    expect(r.missingInformation).toEqual(['installation_record']);
  });

  it('finds the component despite case and surrounding spaces in the reported serial', () => {
    const r = route({ serialNumber: ' tp-0001 ', reportedOn: '2023-05-01', faultCause: 'product' });
    expect(r.component?.serialNumber).toBe('TP-0001');
    expect(r.installationId).toBe('inst-1');
  });

  it('needs a readable report date', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2023-02-30', faultCause: 'product' });
    expect(r.missingInformation).toEqual(['report_date']);
  });

  it('needs an install date for the component or the installation', () => {
    const noDate = { ...HOUSE, installedOn: null };
    const r = route({ serialNumber: 'TP-0002', reportedOn: '2023-05-01', faultCause: 'product' }, noDate);
    expect(r.decision).toBe('needs_information');
    expect(r.missingInformation).toEqual(['install_date']);
  });

  it('flags a report dated before the install date', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2022-03-14', faultCause: 'product' });
    expect(r.decision).toBe('needs_information');
    expect(r.reasons[0]).toEqual({ code: 'report_before_install', params: { reportedOn: '2022-03-14', installedOn: '2022-03-15' } });
  });

  it('accepts a report on the install day itself', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2022-03-15', faultCause: 'product' });
    expect(r.decision).toBe('manufacturer_claim');
    expect(r.ageDays).toBe(0);
  });
});

describe('routeClaim: product faults', () => {
  it('routes a product fault inside the product warranty to the manufacturer', () => {
    const r = route({ serialNumber: 'TI-0001', reportedOn: '2025-06-01', faultCause: 'product' });
    expect(r.decision).toBe('manufacturer_claim');
    expect(r.product).toEqual({ status: 'active', months: 60, endsOn: '2027-03-14' });
    expect(codes(r)).toEqual(['cause_product', 'product_active', 'workmanship_expired']);
  });

  it('still covers the product on the last day of its warranty', () => {
    expect(route({ serialNumber: 'TI-0001', reportedOn: '2027-03-14', faultCause: 'product' }).decision).toBe('manufacturer_claim');
  });

  it('is out of warranty the day after the product warranty ends', () => {
    const r = route({ serialNumber: 'TI-0001', reportedOn: '2027-03-15', faultCause: 'product' });
    expect(r.decision).toBe('out_of_warranty');
    expect(r.missingEvidence).toEqual([]);
  });

  it('does not move a product fault to the installer when only workmanship is active', () => {
    const shortProduct = { ...TERMS, terms: [{ ...TERMS.terms[1]!, productMonths: 12 }] };
    const r = routeClaim({ serialNumber: 'TI-0001', reportedOn: '2023-06-01', faultCause: 'product' }, HOUSE, shortProduct);
    expect(r.workmanship.status).toBe('active');
    expect(r.decision).toBe('out_of_warranty');
  });

  it('needs the terms when none are set for the component type × brand', () => {
    const r = route({ serialNumber: 'NB-0001', reportedOn: '2023-06-01', faultCause: 'product' });
    expect(r.decision).toBe('needs_information');
    expect(r.missingInformation).toEqual(['warranty_terms']);
    expect(r.reasons).toContainEqual({ code: 'terms_missing', params: { componentType: 'battery', brand: 'Nobrand' } });
    expect(r.product.status).toBe('unknown');
  });

  it("uses a replacement component's own install date as its warranty start", () => {
    const r = route({ serialNumber: 'TI-0002', reportedOn: '2027-06-01', faultCause: 'product' });
    expect(r.warrantyStart).toBe('2023-01-31');
    expect(r.product.endsOn).toBe('2028-01-30');
    expect(r.decision).toBe('manufacturer_claim');
  });
});

describe('routeClaim: installation faults and the overlap rule', () => {
  it('routes an installation fault inside the workmanship period to the installer', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2023-05-01', faultCause: 'installation' });
    expect(r.decision).toBe('installer_workmanship');
    expect(r.workmanship).toEqual({ status: 'active', months: 24, endsOn: '2024-03-14' });
  });

  it('sends an installation fault to the installer even while the product warranty is active', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2023-05-01', faultCause: 'installation' });
    expect(r.product.status).toBe('active');
    expect(codes(r)).toContain('product_excludes_installation');
  });

  it('is out of warranty when the workmanship period has ended, even with the product warranty active', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2024-03-15', faultCause: 'installation' });
    expect(r.decision).toBe('out_of_warranty');
    expect(codes(r)).toEqual(['cause_installation', 'product_active', 'workmanship_expired', 'product_excludes_installation']);
  });

  it('routes an installation fault without product terms on workmanship alone', () => {
    const r = route({ serialNumber: 'NB-0001', reportedOn: '2023-05-01', faultCause: 'installation' });
    expect(r.decision).toBe('installer_workmanship');
    expect(r.missingInformation).toEqual([]);
  });

  it("uses the installation's own workmanship period over the default", () => {
    const longer = { ...HOUSE, workmanshipMonths: 120 };
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2030-01-01', faultCause: 'installation' }, longer);
    expect(r.decision).toBe('installer_workmanship');
    expect(r.workmanship.months).toBe(120);
  });
});

describe('routeClaim: cause not yet known', () => {
  it('asks for the cause when either warranty could apply', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2023-05-01' });
    expect(r.decision).toBe('needs_information');
    expect(r.missingInformation).toEqual(['fault_cause']);
    expect(r.faultCause).toBe('unknown');
  });

  it('asks for the cause when only the product warranty is active', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2026-01-01', faultCause: 'unknown' });
    expect(r.missingInformation).toEqual(['fault_cause']);
  });

  it('is out of warranty without asking when both warranties have ended', () => {
    const r = route({ serialNumber: 'TI-0001', reportedOn: '2028-01-01', faultCause: 'not sure' });
    expect(r.decision).toBe('out_of_warranty');
    expect(r.missingInformation).toEqual([]);
  });

  it('asks for both the cause and the terms when terms are missing', () => {
    const r = route({ serialNumber: 'NB-0001', reportedOn: '2023-05-01' });
    expect(r.missingInformation).toEqual(['fault_cause', 'warranty_terms']);
  });
});

describe('routeClaim: missing evidence', () => {
  it("lists the manufacturer's evidence not yet attached, in the terms' order", () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2023-05-01', faultCause: 'product', evidence: ['invoice'] });
    expect(r.missingEvidence).toEqual(['photos', 'serial_photo']);
  });

  it('lists the workmanship evidence for an installer claim', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2023-05-01', faultCause: 'installation', evidence: ['photos'] });
    expect(r.missingEvidence).toEqual(['inspection']);
  });

  it('lists nothing once every item is attached, and ignores junk evidence values', () => {
    const r = route({ serialNumber: 'TI-0001', reportedOn: '2025-06-01', faultCause: 'product', evidence: ['serial_photo', 'error_log', 7, null] });
    expect(r.missingEvidence).toEqual([]);
  });

  it('lists no evidence while information is still needed', () => {
    const r = route({ serialNumber: 'TP-0001', reportedOn: '2023-05-01' });
    expect(r.missingEvidence).toEqual([]);
  });
});

describe('routeClaim: time zone and determinism', () => {
  it("judges a late-night UTC timestamp by the installer's calendar day", () => {
    // 2027-03-14T17:00Z is 01:00 on 15 March in Kuala Lumpur: one day past the inverter warranty.
    const r = route({ serialNumber: 'TI-0001', reportedOn: '2027-03-14T17:00:00Z', faultCause: 'product' });
    expect(r.reportedOn).toBe('2027-03-15');
    expect(r.decision).toBe('out_of_warranty');
  });

  it('gives the same result for the same input', () => {
    const report = { serialNumber: 'TP-0001', reportedOn: '2023-05-01', faultCause: 'product', evidence: ['photos'] };
    expect(route(report)).toEqual(route(structuredClone(report)));
  });

  it('carries the terms label so every answer can show it', () => {
    expect(route({}).termsLabel).toBe('test terms');
  });
});

describe('decide (decision table)', () => {
  it('only ever returns one of the four decisions', () => {
    for (const cause of ['product', 'installation', 'unknown'] as const)
      for (const p of ['active', 'expired', 'unknown'] as const)
        for (const w of ['active', 'expired'] as const) expect(DECISIONS).toContain(decide(cause, p, w).decision);
  });

  it('asks for information exactly when it says Needs information', () => {
    for (const cause of ['product', 'installation', 'unknown'] as const)
      for (const p of ['active', 'expired', 'unknown'] as const)
        for (const w of ['active', 'expired'] as const) {
          const { decision, missing } = decide(cause, p, w);
          expect(missing.length > 0, `${cause}/${p}/${w}`).toBe(decision === 'needs_information');
        }
  });
});

describe('helpers', () => {
  it('reads fault causes loosely and defaults to unknown', () => {
    expect(normaliseCause(' Installation ')).toBe('installation');
    expect(normaliseCause('weather')).toBe('unknown');
    expect(normaliseCause(undefined)).toBe('unknown');
  });

  it('finds no component in an installation without a component list', () => {
    expect(findComponent({ id: 'x', components: undefined as never }, 'TP-0001')).toBeNull();
  });
});
