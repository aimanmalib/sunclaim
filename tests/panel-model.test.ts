import { describe, expect, it } from 'vitest';
import en from '../locales/en.json';
import ms from '../locales/ms.json';
import { DECISIONS, routeClaim, type FaultReport } from '../engine/index';
import { APPEARANCE, FROM_REPORT, panelModel } from '../src/frontend/panel/model';
import type { PanelView } from '../src/panel';
import { HOUSE, TERMS } from './fixtures/terms';

const view = (report: FaultReport, extra: Partial<PanelView> = {}): PanelView => ({
  issueKey: 'SV-1',
  summary: 'Inverter offline',
  result: routeClaim(report, HOUSE, TERMS),
  site: HOUSE.site ?? null,
  causeSource: 'report',
  reportCause: null,
  serialSource: 'label',
  answers: { cause: null, evidence: [] },
  causes: TERMS.faultCauses,
  termsLabel: TERMS.label,
  termsSource: 'default',
  ...extra,
});
const t = en as Record<string, string>;

describe('panel model', () => {
  it('gives each outcome its own lozenge colour and draft button', () => {
    expect(new Set(Object.values(APPEARANCE)).size).toBe(DECISIONS.length);
    expect(new Set(DECISIONS.map((d) => t[`panel.draft_button.${d}`])).size).toBe(DECISIONS.length);
  });

  it('leads a manufacturer claim with the brand and shows the facts behind it', () => {
    const m = panelModel(view({ serialNumber: 'TI-0001', reportedOn: '2025-01-09', faultCause: 'product' }), t);
    expect(m.decisionLabel).toBe(en['decision.manufacturer_claim']);
    expect(m.appearance).toBe('success');
    expect(m.headline).toContain('Testinv');
    expect(m.facts.map((f) => f.label)).toEqual([
      en['panel.fact.serial'], en['panel.fact.component'], en['panel.fact.site'], en['panel.fact.installed'],
      en['panel.fact.reported'], en['panel.fact.product'], en['panel.fact.workmanship'],
    ]);
    expect(m.facts.find((f) => f.label === en['panel.fact.product'])?.value).toContain('2027-03-14');
    expect(m.stillNeeded).toEqual([]);
  });

  it('turns required evidence into ticks with a count', () => {
    const m = panelModel(view({ serialNumber: 'TI-0001', reportedOn: '2025-01-09', faultCause: 'product', evidence: ['error_log'] }, { answers: { cause: null, evidence: ['error_log'] } }), t);
    expect(m.evidence).toEqual([
      { id: 'serial_photo', label: 'serial_photo', attached: false },
      { id: 'error_log', label: 'error_log', attached: true },
    ]);
    expect(m.evidenceCount).toMatch(/^1\b.*\b2\b/);
  });

  it('shows what is still needed with a hint on how to give it', () => {
    const noSerial = panelModel(view({ reportedOn: '2025-01-09' }), t);
    expect(noSerial.decision).toBe('needs_information');
    expect(noSerial.stillNeeded).toEqual([en['missing.serial_number']]);
    expect(noSerial.hints).toEqual([en['panel.hint_serial']]);
    expect(noSerial.facts.map((f) => f.label)).toEqual([en['panel.fact.reported']]);
    const noCause = panelModel(view({ serialNumber: 'TI-0001', reportedOn: '2023-06-01' }), t);
    expect(noCause.hints).toEqual([en['panel.hint_cause']]);
  });

  it('offers "as the report says" first, naming the cause the report gave, then each cause', () => {
    const m = panelModel(view({ serialNumber: 'TI-0001', reportedOn: '2023-06-01', faultCause: 'installation' }, { reportCause: 'installation' }), t);
    expect(m.causeOptions.map((o) => o.value)).toEqual([FROM_REPORT, 'product', 'installation', 'unknown']);
    expect(m.causeOptions[0]!.label).toContain(en['cause.installation']);
    expect(m.causeValue).toBe(FROM_REPORT);
    const chosen = panelModel(view({ serialNumber: 'TI-0001', reportedOn: '2023-06-01' }, { answers: { cause: 'product', evidence: [] } }), ms as Record<string, string>);
    expect(chosen.causeValue).toBe('product');
    expect(chosen.causeOptions[0]!.label).toBe(ms['panel.cause_not_in_report']);
  });
});
