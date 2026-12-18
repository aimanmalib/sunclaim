import { describe, expect, it } from 'vitest';
import { checkInstallation } from '../engine/installation';

const config = { componentTypes: ['panel', 'inverter'], timeZone: 'Asia/Kuala_Lumpur' };
const good = {
  site: '  Fixture roof ',
  installedOn: '2023-06-15',
  workmanshipMonths: '',
  components: [
    { type: 'inverter', brand: ' Testco ', model: '', serialNumber: ' tc inv 7 ' },
    { type: 'panel', brand: 'Testco', model: 'TP-400', serialNumber: 'TC-PNL-7', installedOn: '2024-01-02' },
  ],
};

describe('checkInstallation', () => {
  it('trims text, normalises serials, keeps a later replacement date and drops empty optional fields', () => {
    const r = checkInstallation(good, config, 'inst-a');
    expect(r).toEqual({
      ok: true,
      installation: {
        id: 'inst-a',
        site: 'Fixture roof',
        installedOn: '2023-06-15',
        workmanshipMonths: null,
        components: [
          { type: 'inverter', brand: 'Testco', serialNumber: 'TCINV7' },
          { type: 'panel', brand: 'Testco', model: 'TP-400', serialNumber: 'TC-PNL-7', installedOn: '2024-01-02' },
        ],
      },
    });
  });

  it('accepts a workmanship override typed as text or as a number', () => {
    for (const workmanshipMonths of ['84', 84]) {
      const r = checkInstallation({ ...good, workmanshipMonths }, config, 'i');
      expect(r.ok && r.installation.workmanshipMonths).toBe(84);
    }
  });

  it('lists every problem at once', () => {
    const r = checkInstallation({ site: '', installedOn: '2023-02-30', workmanshipMonths: '7.5', components: [] }, config, 'i');
    expect(r).toEqual({
      ok: false,
      problems: [{ code: 'site_missing' }, { code: 'install_date_invalid' }, { code: 'workmanship_months_invalid' }, { code: 'components_missing' }],
    });
  });

  it('rejects workmanship months outside 0–600', () => {
    for (const workmanshipMonths of [-1, 601, 'abc']) {
      const r = checkInstallation({ ...good, workmanshipMonths }, config, 'i');
      expect(r.ok ? [] : r.problems).toEqual([{ code: 'workmanship_months_invalid' }]);
    }
  });

  it('names the component row for type, brand and serial problems', () => {
    const r = checkInstallation({ ...good, components: [{ type: 'battery', brand: ' ', serialNumber: '' }] }, config, 'i');
    expect(r.ok ? [] : r.problems).toEqual([
      { code: 'component_type_unknown', row: 1 },
      { code: 'component_brand_missing', row: 1 },
      { code: 'component_serial_missing', row: 1 },
    ]);
  });

  it('refuses the same serial twice in one installation, however it is typed', () => {
    const components = [good.components[0], { ...good.components[0], serialNumber: 'TCINV7' }];
    const r = checkInstallation({ ...good, components }, config, 'i');
    expect(r.ok ? [] : r.problems).toEqual([{ code: 'component_serial_repeated', row: 2, serial: 'TCINV7' }]);
  });

  it('refuses a serial held by another installation but not by itself', () => {
    const taken = new Map([['TC-PNL-7', 'inst-b']]);
    const r = checkInstallation(good, config, 'inst-a', taken);
    expect(r.ok ? [] : r.problems).toEqual([{ code: 'serial_taken', row: 2, serial: 'TC-PNL-7' }]);
    expect(checkInstallation(good, config, 'inst-b', taken).ok).toBe(true);
  });

  it('rejects a replacement date that is invalid or before the install date', () => {
    const at = (installedOn: string) => checkInstallation({ ...good, components: [{ ...good.components[1], installedOn }] }, config, 'i');
    const bad = at('2024-13-01');
    expect(bad.ok ? [] : bad.problems).toEqual([{ code: 'component_date_invalid', row: 1 }]);
    const early = at('2023-06-14');
    expect(early.ok ? [] : early.problems).toEqual([{ code: 'component_before_install', row: 1 }]);
  });
});
