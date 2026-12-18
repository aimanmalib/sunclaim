// Frozen terms for engine tests. Independent of config/warranty-terms.json, which an installer may edit.
import { parseTermsConfig, type Installation } from '../../engine/index';

export const TERMS = parseTermsConfig({
  label: 'test terms',
  timeZone: 'Asia/Kuala_Lumpur',
  componentTypes: ['panel', 'inverter', 'battery'],
  faultCauses: ['product', 'installation', 'unknown'],
  evidence: ['photos', 'serial_photo', 'invoice', 'error_log', 'inspection'],
  workmanship: { months: 24, evidence: ['photos', 'inspection'] },
  terms: [
    { componentType: 'panel', brand: 'Testpanel', productMonths: 120, evidence: ['photos', 'serial_photo', 'invoice'] },
    { componentType: 'inverter', brand: 'Testinv', productMonths: 60, evidence: ['serial_photo', 'error_log'] },
  ],
});

/** Installed 2022-03-15: workmanship (24 months) covers to 2024-03-14, inverter (60) to 2027-03-14, panel (120) to 2032-03-14. */
export const HOUSE: Installation = {
  id: 'inst-1',
  site: 'Test site 1',
  installedOn: '2022-03-15',
  components: [
    { type: 'panel', brand: 'Testpanel', model: 'TP-400', serialNumber: 'TP-0001' },
    { type: 'inverter', brand: 'Testinv', model: 'TI-5', serialNumber: 'TI-0001' },
    { type: 'battery', brand: 'Nobrand', model: 'NB-10', serialNumber: 'NB-0001' },
    { type: 'inverter', brand: 'Testinv', model: 'TI-5', serialNumber: 'TI-0002', installedOn: '2023-01-31' },
    { type: 'panel', brand: 'Testpanel', model: 'TP-400', serialNumber: 'TP-0002', installedOn: null },
  ],
};
