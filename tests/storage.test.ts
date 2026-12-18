import { beforeEach, describe, expect, it } from 'vitest';
import { INDEX_KEY, RECORD_PREFIX, Register, SERIAL_PREFIX, TERMS_KEY } from '../src/storage';
import { TermsConfigError } from '../engine/terms';
import { MemoryStore, counterIds } from './helpers/memory-store';
import { FIXTURE_TERMS, sampleInstallation } from './fixtures/register';

let store: MemoryStore;
let reg: Register;
beforeEach(() => {
  store = new MemoryStore();
  reg = new Register(store, FIXTURE_TERMS, counterIds());
});

describe('installation register (KVS)', () => {
  it('creates an installation: record, one key per normalised serial, index entry', async () => {
    const r = await reg.saveInstallation(sampleInstallation());
    expect(r.ok).toBe(true);
    expect(store.data.get(SERIAL_PREFIX + 'TC-INV-1')).toBe('inst-1');
    expect(store.data.get(SERIAL_PREFIX + 'TC-PNL-1')).toBe('inst-1');
    expect(store.data.get(INDEX_KEY)).toEqual(['inst-1']);
    expect(store.data.get(RECORD_PREFIX + 'inst-1')).toMatchObject({ id: 'inst-1', site: 'Fixture site 1', installedOn: '2024-03-01', workmanshipMonths: null });
  });

  it('finds an installation by any of its serials, typed loosely', async () => {
    await reg.saveInstallation(sampleInstallation());
    expect((await reg.findInstallationBySerial('  tc-pnl-1 '))?.id).toBe('inst-1');
    expect(await reg.findInstallationBySerial('TC-NOPE')).toBeNull();
    expect(await reg.findInstallationBySerial('')).toBeNull();
  });

  it('refuses a serial that already belongs to another installation', async () => {
    await reg.saveInstallation(sampleInstallation());
    const r = await reg.saveInstallation(sampleInstallation(['tc-inv-2', 'TC-PNL-1']));
    expect(r).toEqual({ ok: false, problems: [{ code: 'serial_taken', row: 2, serial: 'TC-PNL-1' }] });
    expect(store.data.get(INDEX_KEY)).toEqual(['inst-1']);
  });

  it('edits an installation in place and frees serials it no longer has', async () => {
    await reg.saveInstallation(sampleInstallation());
    const r = await reg.saveInstallation(sampleInstallation(['tc-inv-1', 'tc-pnl-9']), 'inst-1');
    expect(r.ok).toBe(true);
    expect(store.data.has(SERIAL_PREFIX + 'TC-PNL-1')).toBe(false);
    expect(store.data.get(SERIAL_PREFIX + 'TC-PNL-9')).toBe('inst-1');
    expect(store.data.get(INDEX_KEY)).toEqual(['inst-1']);
    // The freed serial can now be registered elsewhere.
    expect((await reg.saveInstallation(sampleInstallation(['tc-inv-3', 'tc-pnl-1']))).ok).toBe(true);
  });

  it('refuses to edit an installation that does not exist', async () => {
    expect(await reg.saveInstallation(sampleInstallation(), 'inst-404')).toEqual({ ok: false, problems: [{ code: 'installation_missing' }] });
  });

  it('removes an installation with its serial keys and index entry', async () => {
    await reg.saveInstallation(sampleInstallation());
    await reg.saveInstallation(sampleInstallation(['tc-inv-2']));
    expect(await reg.deleteInstallation('inst-1')).toBe(true);
    expect(await reg.findInstallationBySerial('TC-INV-1')).toBeNull();
    expect(store.data.has(RECORD_PREFIX + 'inst-1')).toBe(false);
    expect(store.data.get(INDEX_KEY)).toEqual(['inst-2']);
    expect((await reg.listInstallations()).map((i) => i.id)).toEqual(['inst-2']);
    expect(await reg.deleteInstallation('inst-1')).toBe(false);
  });

  it('validates components against the component types in the current terms', async () => {
    const raw = { ...sampleInstallation(), components: [{ type: 'battery', brand: 'Testco', serialNumber: 'TC-BAT-1' }] };
    expect(await reg.saveInstallation(raw)).toEqual({ ok: false, problems: [{ code: 'component_type_unknown', row: 1 }] });
  });
});

describe('warranty terms (KVS)', () => {
  it('uses the defaults until an admin saves terms', async () => {
    const r = await reg.getTerms();
    expect(r.source).toBe('default');
    expect(r.terms.label).toBe('fixture terms');
  });

  it('saves a valid admin edit and uses it from then on', async () => {
    const edited = { ...FIXTURE_TERMS, workmanship: { months: 120, evidence: ['photo', 'receipt'] } };
    await reg.saveTerms(edited);
    const r = await reg.getTerms();
    expect(r.source).toBe('admin');
    expect(r.terms.workmanship).toEqual({ months: 120, evidence: ['photo', 'receipt'] });
  });

  it('rejects an invalid edit without touching the stored terms', async () => {
    await reg.saveTerms(FIXTURE_TERMS);
    const bad = { ...FIXTURE_TERMS, terms: [{ componentType: 'inverter', brand: 'Testco', productMonths: -1, evidence: ['nope'] }] };
    await expect(reg.saveTerms(bad)).rejects.toBeInstanceOf(TermsConfigError);
    expect((await reg.getTerms()).terms.terms[0]?.productMonths).toBe(60);
  });

  it('falls back to the defaults when the stored copy no longer validates, and restores them on reset', async () => {
    store.data.set(TERMS_KEY, { label: '' });
    expect((await reg.getTerms()).source).toBe('default');
    await reg.saveTerms(FIXTURE_TERMS);
    await reg.resetTerms();
    expect(store.data.has(TERMS_KEY)).toBe(false);
    expect((await reg.getTerms()).source).toBe('default');
  });

  it('accepts the shipped config/warranty-terms.json as its default', async () => {
    const shipped = new Register(new MemoryStore());
    const r = await shipped.getTerms();
    expect(r.source).toBe('default');
    expect(r.terms.componentTypes.length).toBeGreaterThan(0);
  });
});
