// Frozen report-parsing fixture. Tests lock this, not config/report-parsing.json, which an installer may extend.
import { parseReportParsing } from '../../engine/report-text';

export const PARSING = parseReportParsing({
  labels: { serial: ['serial number', 'serial', 's/n', 'nombor siri'], cause: ['cause', 'punca'], reported: ['reported on', 'tarikh lapor'] },
  causeWords: {
    product: ['product', 'defect', 'produk'],
    installation: ['installation', 'wiring', 'pemasangan'],
    unknown: ['unknown', 'tidak diketahui'],
  },
  serialPattern: '[A-Za-z0-9][A-Za-z0-9-]{2,30}[A-Za-z0-9]',
  maxSerialCandidates: 5,
});
