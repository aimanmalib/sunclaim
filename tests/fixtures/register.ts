// Frozen terms fixture for storage and admin tests. Tests lock this shape, not config/warranty-terms.json, which an
// admin may replace.
export const FIXTURE_TERMS = {
  label: 'fixture terms',
  timeZone: 'Asia/Kuala_Lumpur',
  componentTypes: ['panel', 'inverter'],
  faultCauses: ['product', 'installation', 'unknown'],
  evidence: ['photo', 'label', 'receipt'],
  workmanship: { months: 24, evidence: ['photo'] },
  terms: [{ componentType: 'inverter', brand: 'Testco', productMonths: 60, evidence: ['label', 'receipt'] }],
};

export const sampleInstallation = (serials: string[] = ['tc-inv-1', 'tc-pnl-1']) => ({
  site: 'Fixture site 1',
  installedOn: '2024-03-01',
  workmanshipMonths: '',
  components: serials.map((serialNumber, i) => ({ type: i === 0 ? 'inverter' : 'panel', brand: 'Testco', model: '', serialNumber })),
});
