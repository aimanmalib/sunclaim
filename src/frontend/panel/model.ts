// Turns the panel resolver's answer into the strings and states the panel shows. Pure, so tests can check every
// outcome without rendering UI Kit.
import { format, lookup, type MessageTable } from '../../../engine/text';
import { reasonText } from '../../../engine/claim-pack';
import type { Decision } from '../../../engine/index';
import type { WarrantyWindow } from '../../../engine/route';
import type { PanelView } from '../../panel';

export type LozengeAppearance = 'success' | 'inprogress' | 'removed' | 'moved';

/** Lozenge colour per outcome: claimable from someone else, our own repair, nobody pays, waiting on facts. */
export const APPEARANCE: Record<Decision, LozengeAppearance> = {
  manufacturer_claim: 'success',
  installer_workmanship: 'inprogress',
  out_of_warranty: 'removed',
  needs_information: 'moved',
};

export interface Fact {
  label: string;
  value: string;
}

export interface EvidenceItem {
  id: string;
  label: string;
  attached: boolean;
}

export interface PanelModel {
  decision: Decision;
  decisionLabel: string;
  appearance: LozengeAppearance;
  headline: string;
  facts: Fact[];
  reasons: string[];
  stillNeeded: string[];
  hints: string[];
  evidence: EvidenceItem[];
  evidenceCount: string | null;
  causeOptions: { label: string; value: string }[];
  causeValue: string;
  draftLabel: string;
  terms: string;
}

/** Select value meaning "use what the report text says". */
export const FROM_REPORT = 'report';

function windowText(t: MessageTable, w: WarrantyWindow): string {
  if (!w.endsOn) return t['panel.fact.unknown'] ?? '';
  return format(lookup(t, w.status === 'active' ? 'panel.fact.until' : 'panel.fact.ended'), { endsOn: w.endsOn });
}

export function panelModel(view: PanelView, t: MessageTable): PanelModel {
  const r = view.result;
  const c = r.component;
  const d = r.decision;
  const facts: Fact[] = [];
  if (r.serialNumber) facts.push({ label: lookup(t, 'panel.fact.serial'), value: r.serialNumber });
  if (c) {
    const componentType = lookup(t, `component.${c.type}`, c.type);
    facts.push({ label: lookup(t, 'panel.fact.component'), value: format(lookup(t, 'panel.fact.component_value'), { componentType, brand: c.brand, model: c.model?.trim() ?? '' }).trim() });
    if (view.site) facts.push({ label: lookup(t, 'panel.fact.site'), value: view.site });
  }
  if (r.warrantyStart) facts.push({ label: lookup(t, 'panel.fact.installed'), value: r.warrantyStart });
  if (r.reportedOn) {
    const value = r.ageDays === null ? r.reportedOn : format(lookup(t, 'panel.fact.reported_value'), { reportedOn: r.reportedOn, ageDays: r.ageDays });
    facts.push({ label: lookup(t, 'panel.fact.reported'), value });
  }
  if (r.ageDays !== null) {
    facts.push({ label: lookup(t, 'panel.fact.product'), value: windowText(t, r.product) });
    facts.push({ label: lookup(t, 'panel.fact.workmanship'), value: windowText(t, r.workmanship) });
  }

  const hints: string[] = [];
  if (r.missingInformation.includes('serial_number') || r.missingInformation.includes('installation_record')) hints.push(lookup(t, 'panel.hint_serial'));
  if (r.missingInformation.includes('fault_cause')) hints.push(lookup(t, 'panel.hint_cause'));

  const attached = new Set(view.answers.evidence);
  const evidence = r.requiredEvidence.map((id) => ({ id, label: lookup(t, `evidence.${id}`, id), attached: attached.has(id) }));
  const count = evidence.filter((e) => e.attached).length;

  const reportCause = view.reportCause ? lookup(t, `cause.${view.reportCause}`, view.reportCause) : null;
  const causeOptions = [
    { label: reportCause ? format(lookup(t, 'panel.cause_from_report'), { cause: reportCause }) : lookup(t, 'panel.cause_not_in_report'), value: FROM_REPORT },
    ...view.causes.map((cause) => ({ label: lookup(t, `cause.${cause}`, cause), value: cause })),
  ];

  return {
    decision: d,
    decisionLabel: lookup(t, `decision.${d}`, d),
    appearance: APPEARANCE[d],
    headline: format(lookup(t, `panel.headline.${d}`), { brand: c?.brand ?? '' }),
    facts,
    reasons: r.reasons.map((reason) => reasonText(t, reason)),
    stillNeeded: r.missingInformation.map((m) => lookup(t, `missing.${m}`, m)),
    hints,
    evidence,
    evidenceCount: evidence.length ? format(lookup(t, 'panel.evidence_count'), { attached: count, required: evidence.length }) : null,
    causeOptions,
    causeValue: view.answers.cause ?? FROM_REPORT,
    draftLabel: lookup(t, `panel.draft_button.${d}`),
    terms: format(lookup(t, 'panel.terms'), { label: view.termsLabel }),
  };
}
