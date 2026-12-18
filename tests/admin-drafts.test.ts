import { describe, expect, it } from 'vitest';
import { parseTermsConfig } from '../engine/terms';
import { checkRow, emptyRow, parseMonths, putRow, removeRow, rowInput, setWorkmanship, toggle } from '../src/frontend/admin/terms-draft';
import { addComponent, blankInstallation, componentSummary, dropComponent, setComponent, toInput } from '../src/frontend/admin/installation-draft';
import { FIXTURE_TERMS } from './fixtures/register';

const terms = parseTermsConfig(FIXTURE_TERMS);

describe('terms draft (admin page)', () => {
  it('parses month counts strictly', () => {
    expect(parseMonths(' 120 ')).toBe(120);
    expect(parseMonths('0')).toBe(0);
    for (const s of ['', '-1', '10.5', '12 months', '601']) expect(parseMonths(s)).toBeNull();
  });

  it('adds a product row with evidence in config order, and the result passes the server check', () => {
    const r = checkRow(terms, { componentType: 'panel', brand: ' Newco ', months: '144', evidence: ['receipt', 'photo'] }, null);
    expect(r).toEqual({ ok: true, row: { componentType: 'panel', brand: 'Newco', productMonths: 144, evidence: ['photo', 'receipt'] } });
    const next = r.ok ? putRow(terms, r.row, null) : terms;
    expect(next.terms).toHaveLength(2);
    expect(() => parseTermsConfig(next)).not.toThrow();
  });

  it('reports a missing brand, bad months and a repeated type × brand', () => {
    expect(checkRow(terms, { ...emptyRow(terms), months: 'x' }, null)).toEqual({ ok: false, problems: ['row_brand_missing', 'row_months_invalid'] });
    expect(checkRow(terms, { componentType: 'inverter', brand: 'testco', months: '12', evidence: [] }, null)).toEqual({ ok: false, problems: ['row_repeated'] });
  });

  it('edits a row in place, keeping its own type × brand', () => {
    const input = { ...rowInput(terms.terms[0]!), months: '72' };
    const r = checkRow(terms, input, 0);
    expect(r.ok).toBe(true);
    expect(r.ok && putRow(terms, r.row, 0).terms).toEqual([{ ...terms.terms[0], productMonths: 72 }]);
  });

  it('removes a row and sets the workmanship terms, refusing a bad month count', () => {
    expect(removeRow(terms, 0).terms).toEqual([]);
    expect(setWorkmanship(terms, '36', ['receipt', 'photo'])?.workmanship).toEqual({ months: 36, evidence: ['photo', 'receipt'] });
    expect(setWorkmanship(terms, 'thirty', [])).toBeNull();
  });

  it('toggles evidence ids without duplicates', () => {
    expect(toggle(['a'], 'a', true)).toEqual(['a']);
    expect(toggle(['a'], 'b', true)).toEqual(['a', 'b']);
    expect(toggle(['a', 'b'], 'a', false)).toEqual(['b']);
  });
});

describe('installation draft (admin page)', () => {
  it('adds, edits and drops component rows but always keeps one', () => {
    let f = blankInstallation('panel');
    f = addComponent(f, 'panel');
    f = setComponent(f, 1, { serialNumber: 'X-2', type: 'inverter' });
    expect(f.components.map((c) => [c.type, c.serialNumber])).toEqual([['panel', ''], ['inverter', 'X-2']]);
    f = dropComponent(f, 0);
    expect(f.components).toHaveLength(1);
    expect(dropComponent(f, 0).components).toHaveLength(1);
  });

  it('loads a stored installation into the form without losing a replacement date', () => {
    const f = toInput({
      id: 'i', site: 'S', installedOn: '2024-01-01', workmanshipMonths: 84,
      components: [{ type: 'panel', brand: 'B', serialNumber: 'P-1', installedOn: '2025-01-01' }],
    });
    expect(f).toEqual({ site: 'S', installedOn: '2024-01-01', workmanshipMonths: '84', components: [{ type: 'panel', brand: 'B', model: '', serialNumber: 'P-1', installedOn: '2025-01-01' }] });
  });

  it('summarises a component on one line, skipping an empty model', () => {
    expect(componentSummary({ type: 'panel', brand: 'B', serialNumber: 'P-1' }, (t) => t.toUpperCase())).toBe('PANEL, B, P-1');
  });
});
