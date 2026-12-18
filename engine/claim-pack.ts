// Draft claim pack: plain text a person reviews, edits and sends. Sunclaim never sends it. One draft per decision:
// a claim to the manufacturer, a workmanship job for the installer, a request for the missing information, or an
// out-of-warranty notice for the customer. Every sentence comes from the message table (locales/*.json).
import { format, lookup, type MessageTable } from './text';
import type { Decision } from './index';
import type { Installation, Reason, RoutingResult } from './route';

export interface ClaimPackInput {
  result: RoutingResult;
  installation?: Installation | null;
  issue: { key: string | null; summary?: string | null };
  /** Evidence ids already provided with the report. */
  provided?: string[];
}

export interface ClaimPack {
  decision: Decision;
  subject: string;
  /** Plain text, lines separated by "\n". */
  body: string;
}

export function reasonText(t: MessageTable, r: Reason): string {
  return format(lookup(t, `reason.${r.code}`, r.code), r.params ?? {});
}

const bullets = (items: string[]) => items.map((s) => `- ${s}`);

export function draftClaimPack(input: ClaimPackInput, t: MessageTable): ClaimPack {
  const { result: r, installation, issue } = input;
  const c = r.component;
  const p = {
    issueKey: issue.key ?? '—',
    summary: (issue.summary ?? '').trim() || '—',
    site: installation?.site?.trim() || '—',
    componentType: c ? lookup(t, `component.${c.type}`, c.type) : '—',
    brand: c?.brand ?? '—',
    model: c?.model?.trim() || '—',
    serial: r.serialNumber ?? '—',
    installedOn: r.warrantyStart ?? '—',
    reportedOn: r.reportedOn ?? '—',
    ageDays: r.ageDays ?? '—',
    productEndsOn: r.product.endsOn ?? '—',
    productMonths: r.product.months ?? '—',
    workmanshipEndsOn: r.workmanship.endsOn ?? '—',
    workmanshipMonths: r.workmanship.months ?? '—',
    terms: r.termsLabel,
  };
  const d = r.decision;
  const f = (key: string) => format(lookup(t, key), p);
  const lines: string[] = [f(`draft.${d}.to`), '', f(`draft.${d}.intro`), ''];
  lines.push(f('draft.facts'), ...bullets([f('draft.fact_issue'), ...(c ? [f('draft.fact_site'), f('draft.fact_component'), f('draft.fact_serial'), f('draft.fact_dates')] : [f('draft.fact_serial')])]));
  if (r.product.endsOn) lines.push(`- ${f('draft.fact_product')}`);
  if (r.workmanship.endsOn) lines.push(`- ${f('draft.fact_workmanship')}`);
  lines.push('', f('draft.why'), ...bullets(r.reasons.map((reason) => reasonText(t, reason))));

  if (d === 'needs_information') {
    lines.push('', f('draft.still_needed'), ...bullets(r.missingInformation.map((m) => lookup(t, `missing.${m}`, m))));
  }
  if (d === 'manufacturer_claim' || d === 'installer_workmanship') {
    const missing = new Set(r.missingEvidence);
    const attached = r.requiredEvidence.filter((e) => !missing.has(e));
    const label = (e: string) => lookup(t, `evidence.${e}`, e);
    if (attached.length) lines.push('', f('draft.evidence_attached'), ...bullets(attached.map(label)));
    if (missing.size) lines.push('', f('draft.evidence_missing'), ...bullets(r.missingEvidence.map(label)));
  }
  lines.push('', f(`draft.${d}.close`), '', f('draft.footer'));
  return { decision: d, subject: f(`draft.${d}.subject`), body: lines.join('\n') };
}
