// Renders docs/ROUTING.md from the decision function and the terms config, so the published table cannot drift
// from the code. tests/routing-doc.test.ts fails when the committed file differs; scripts/jana-routing.sh rewrites it.
import { decide, type WarrantyStatus } from './route';
import { FAULT_CAUSES, type TermsConfig } from './terms';

const DECISION_LABEL: Record<string, string> = {
  manufacturer_claim: 'Manufacturer claim',
  installer_workmanship: 'Installer workmanship',
  out_of_warranty: 'Out of warranty',
  needs_information: 'Needs information',
};

const PRODUCT: WarrantyStatus[] = ['active', 'expired', 'unknown'];
const WORKMANSHIP: Exclude<WarrantyStatus, 'unknown'>[] = ['active', 'expired'];

const months = (n: number) => `${n} months`;

export function renderRoutingDoc(config: TermsConfig): string {
  const out: string[] = [
    '# Routing rules',
    '',
    '<!-- Generated from engine/route.ts and config/warranty-terms.json by scripts/jana-routing.sh. Do not edit by hand. -->',
    '',
    'Sunclaim checks a fault report in this order and stops at the first step that cannot be answered:',
    '',
    '1. Serial number present, else **Needs information** (serial number).',
    '2. Serial number found in the installation register, else **Needs information** (installation record).',
    '3. Report date readable, else **Needs information** (report date).',
    '4. Warranty start date known (the component\'s own date, otherwise the installation date), else **Needs information** (install date).',
    '5. Report date not before the warranty start date, else **Needs information** (install date, report date).',
    '6. Product warranty from the terms for the component type × brand; workmanship warranty from the installation\'s period, or the default.',
    '7. The decision table below.',
    '',
    `Dates are calendar days in the installer's time zone (\`${config.timeZone}\`). A warranty of N months that starts on`,
    'day D covers up to and including the day before D + N months; a day that does not exist in the target month is',
    'clamped to the month\'s last day.',
    '',
    '## Decision table',
    '',
    'Overlap rule: when the product warranty is still active but the fault comes from the installation, the installer\'s',
    'workmanship warranty applies, because a product warranty excludes improper installation (docs/SOURCES.md S1).',
    '',
    '| Fault cause | Product warranty | Workmanship warranty | Decision | Information still needed |',
    '|---|---|---|---|---|',
  ];
  for (const cause of FAULT_CAUSES) {
    for (const product of PRODUCT) {
      for (const workmanship of WORKMANSHIP) {
        const { decision, missing } = decide(cause, product, workmanship);
        const productText = product === 'unknown' ? 'no terms set' : product;
        out.push(`| ${cause} | ${productText} | ${workmanship} | ${DECISION_LABEL[decision]} | ${missing.join(', ') || '—'} |`);
      }
    }
  }
  out.push(
    '',
    'For a claim, the evidence still missing is the evidence the applicable terms ask for minus the evidence already',
    'attached to the report.',
    '',
    `## Terms (${config.label})`,
    '',
  );
  if (config.note) out.push(config.note, '');
  out.push(
    `Workmanship warranty (default): ${months(config.workmanship.months)}; evidence: ${config.workmanship.evidence.join(', ') || '—'}.`,
    '',
    '| Component type | Brand | Product warranty | Evidence the manufacturer asks for |',
    '|---|---|---|---|',
  );
  for (const t of config.terms) {
    out.push(`| ${t.componentType} | ${t.brand} | ${months(t.productMonths)} | ${t.evidence.join(', ') || '—'} |`);
  }
  return out.join('\n') + '\n';
}
