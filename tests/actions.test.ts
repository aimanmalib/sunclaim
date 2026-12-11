import { describe, expect, it } from 'vitest';
import { lookupInstallationCore } from '../src/actions';
import { normaliseSerial } from '../src/storage';

const registered = { site: 'Sample site A', components: [] };
const find = async (serial: string) => (serial === 'SMP-INV-0001' ? registered : undefined);

describe('normaliseSerial', () => {
  it('trims, upper-cases and removes inner spaces', () => {
    expect(normaliseSerial('  smp-inv 0001 ')).toBe('SMP-INV0001');
    expect(normaliseSerial('smp-inv-0001')).toBe('SMP-INV-0001');
  });
  it('rejects empty and non-string input', () => {
    expect(normaliseSerial('   ')).toBeNull();
    expect(normaliseSerial(42)).toBeNull();
    expect(normaliseSerial(undefined)).toBeNull();
  });
});

describe('lookup-installation action', () => {
  it('returns the installation for a registered serial', async () => {
    expect(await lookupInstallationCore({ serialNumber: 'smp-inv-0001' }, find)).toEqual({
      found: true,
      serialNumber: 'SMP-INV-0001',
      installation: registered,
    });
  });
  it('routes a missing serial to needs_information', async () => {
    expect(await lookupInstallationCore({}, find)).toEqual({
      found: false,
      serialNumber: null,
      reason: 'missing_serial',
      decision: 'needs_information',
    });
  });
  it('routes an unregistered serial to needs_information', async () => {
    const r = await lookupInstallationCore({ serialNumber: 'SMP-PNL-9999' }, find);
    expect(r).toMatchObject({ found: false, serialNumber: 'SMP-PNL-9999', reason: 'not_registered', decision: 'needs_information' });
  });
});
