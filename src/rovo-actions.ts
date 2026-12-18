// Rovo actions that route a fault report: route-claim, list-missing-evidence, draft-claim-pack (all GET) and
// record-decision (UPDATE, only after the person confirms). They run the same engine as the work item panel
// (`panelApi().assess`), so the agent and the panel always agree. Each returns structured data any agent can reuse.
// Inputs can be wrong (an agent fills them), so every value is checked; anything unusable ends in "Needs information".
import { draftClaimPack, reasonText } from '../engine/claim-pack';
import { routeClaim, type Installation, type RoutingResult } from '../engine/route';
import { FAULT_CAUSES, type FaultCause } from '../engine/terms';
import { format, lookup, type MessageTable } from '../engine/text';
import { messagesFor } from './i18n';
import { forgeDecisionJira, type DecisionJira } from './jira-decision';
import { panelApi, type PanelDeps, type StatedFacts } from './panel';
import { normaliseSerial, register as forgeRegister, type Register } from './storage';

export interface ActionContext {
  locale?: unknown;
  jira?: { issueKey?: unknown; issueId?: unknown };
}

export interface ActionPayload {
  issueKey?: unknown;
  serialNumber?: unknown;
  reportedOn?: unknown;
  faultCause?: unknown;
  language?: unknown;
  confirmed?: unknown;
  context?: ActionContext;
}

export interface ActionDeps extends PanelDeps {
  register?: Register;
  jira?: DecisionJira;
}

const KEY = /^[A-Z][A-Z0-9_]*-\d+$/;

/** The work item: a key the person named, else the work item the agent was opened or assigned on. */
export function issueRefOf(payload: ActionPayload, context?: ActionContext): string | null {
  const named = typeof payload?.issueKey === 'string' ? payload.issueKey.trim().toUpperCase() : '';
  if (KEY.test(named)) return named;
  const jira = (payload?.context ?? context)?.jira;
  if (typeof jira?.issueKey === 'string' && KEY.test(jira.issueKey.trim().toUpperCase())) return jira.issueKey.trim().toUpperCase();
  const id = jira?.issueId;
  if ((typeof id === 'string' && /^\d+$/.test(id)) || (typeof id === 'number' && Number.isInteger(id) && id > 0)) return String(id);
  return null;
}

/** Facts the person stated in chat. A cause of "unknown" states nothing, so it does not hide what the report says. */
export function statedFacts(payload: ActionPayload): StatedFacts {
  const cause = typeof payload?.faultCause === 'string' ? payload.faultCause.trim().toLowerCase() : '';
  const reportedOn = typeof payload?.reportedOn === 'string' && payload.reportedOn.trim() ? payload.reportedOn.trim() : null;
  return {
    serialNumber: normaliseSerial(payload?.serialNumber),
    reportedOn,
    faultCause: cause !== 'unknown' && (FAULT_CAUSES as readonly string[]).includes(cause) ? (cause as FaultCause) : null,
  };
}

function tableFor(payload: ActionPayload, context?: ActionContext): MessageTable {
  const lang = typeof payload?.language === 'string' ? payload.language : (payload?.context ?? context)?.locale;
  return messagesFor(typeof lang === 'string' ? lang : null) as Record<string, string>;
}

interface Routed {
  issueKey: string | null;
  summary: string | null;
  site: string | null;
  installation: Installation | null;
  provided: string[];
  result: RoutingResult;
}

type RouteOutcome = { ok: true; routed: Routed } | { ok: false; issueKey: string };

function engine(deps: ActionDeps) {
  const reg = deps.register ?? forgeRegister;
  const panel = panelApi({ ...deps, register: reg });
  return async function route(payload: ActionPayload, context?: ActionContext): Promise<RouteOutcome> {
    const issueKey = issueRefOf(payload, context);
    const facts = statedFacts(payload);
    if (issueKey) {
      const a = await panel.assess(issueKey, facts);
      if (!a.ok) return { ok: false, issueKey };
      const v = a.view;
      return { ok: true, routed: { issueKey: a.item.key, summary: v.summary, site: v.site, installation: a.installation, provided: v.answers.evidence, result: v.result } };
    }
    const { terms } = await reg.getTerms();
    const installation = facts.serialNumber ? await reg.findInstallationBySerial(facts.serialNumber) : null;
    const result = routeClaim({ serialNumber: facts.serialNumber, reportedOn: facts.reportedOn, faultCause: facts.faultCause ?? 'unknown', evidence: [] }, installation, terms);
    return { ok: true, routed: { issueKey: null, summary: null, site: installation?.site ?? null, installation, provided: [], result } };
  };
}

const evidenceLabel = (t: MessageTable) => (id: string) => lookup(t, `evidence.${id}`, id);

function unreadable(t: MessageTable, issueKey: string) {
  return {
    ok: false as const,
    error: 'issue_unreadable' as const,
    issueKey,
    decision: 'needs_information' as const,
    decisionLabel: lookup(t, 'decision.needs_information'),
    message: format(lookup(t, 'action.issue_unreadable'), { issueKey }),
  };
}

function evidenceView(t: MessageTable, r: Routed) {
  const label = evidenceLabel(t);
  const missing = new Set(r.result.missingEvidence);
  return {
    missingInformation: r.result.missingInformation.map((m) => lookup(t, `missing.${m}`, m)),
    requiredEvidence: r.result.requiredEvidence.map((id) => ({ id, label: label(id), attached: !missing.has(id) })),
    missingEvidence: r.result.missingEvidence.map(label),
  };
}

function routeView(t: MessageTable, r: Routed) {
  const res = r.result;
  const c = res.component;
  return {
    ok: true as const,
    issueKey: r.issueKey,
    decision: res.decision,
    decisionLabel: lookup(t, `decision.${res.decision}`),
    reasons: res.reasons.map((reason) => reasonText(t, reason)),
    serialNumber: res.serialNumber,
    site: r.site,
    component: c ? { type: lookup(t, `component.${c.type}`, c.type), brand: c.brand, model: c.model?.trim() || null } : null,
    installedOn: res.warrantyStart,
    reportedOn: res.reportedOn,
    productWarranty: res.product,
    workmanshipWarranty: res.workmanship,
    ...evidenceView(t, r),
    termsLabel: res.termsLabel,
    note: lookup(t, 'action.human_sends'),
  };
}

export function rovoActions(deps: ActionDeps = {}) {
  const route = engine(deps);
  const jira = deps.jira ?? forgeDecisionJira;

  return {
    async routeClaim(payload: ActionPayload, context?: ActionContext) {
      const t = tableFor(payload, context);
      const o = await route(payload, context);
      return o.ok ? routeView(t, o.routed) : unreadable(t, o.issueKey);
    },

    async listMissingEvidence(payload: ActionPayload, context?: ActionContext) {
      const t = tableFor(payload, context);
      const o = await route(payload, context);
      if (!o.ok) return unreadable(t, o.issueKey);
      const r = o.routed;
      return { ok: true as const, issueKey: r.issueKey, decision: r.result.decision, decisionLabel: lookup(t, `decision.${r.result.decision}`), ...evidenceView(t, r), note: lookup(t, 'action.human_sends') };
    },

    async draftClaimPack(payload: ActionPayload, context?: ActionContext) {
      const t = tableFor(payload, context);
      const o = await route(payload, context);
      if (!o.ok) return unreadable(t, o.issueKey);
      const r = o.routed;
      const draft = draftClaimPack({ result: r.result, installation: r.installation, issue: { key: r.issueKey, summary: r.summary }, provided: r.provided }, t);
      return { ok: true as const, issueKey: r.issueKey, decision: draft.decision, decisionLabel: lookup(t, `decision.${draft.decision}`), subject: draft.subject, body: draft.body, note: lookup(t, 'action.human_sends') };
    },

    /** Comments the decision on the work item and hands it back to the reporter. Changes nothing until confirmed. */
    async recordDecision(payload: ActionPayload, context?: ActionContext) {
      const t = tableFor(payload, context);
      const issueKey = issueRefOf(payload, context);
      if (!issueKey) return { ok: false as const, error: 'no_issue' as const, message: lookup(t, 'action.no_issue') };
      if (payload?.confirmed !== true && payload?.confirmed !== 'true') {
        return { ok: false as const, error: 'not_confirmed' as const, issueKey, message: format(lookup(t, 'action.not_confirmed'), { issueKey }) };
      }
      const o = await route(payload, context);
      if (!o.ok) return unreadable(t, o.issueKey);
      const v = routeView(t, o.routed);
      const key = o.routed.issueKey ?? issueKey;
      const lines = [
        format(lookup(t, 'comment.title'), { decision: v.decisionLabel }),
        lookup(t, 'draft.why'),
        ...v.reasons.map((s) => `- ${s}`),
        ...(v.missingInformation.length ? [lookup(t, 'draft.still_needed'), ...v.missingInformation.map((s) => `- ${s}`)] : []),
        ...(v.missingEvidence.length ? [lookup(t, 'draft.evidence_missing'), ...v.missingEvidence.map((s) => `- ${s}`)] : []),
        lookup(t, 'comment.footer'),
      ];
      if (!(await jira.addComment(key, lines))) {
        return { ok: false as const, error: 'comment_failed' as const, issueKey: key, message: format(lookup(t, 'action.comment_failed'), { issueKey: key }) };
      }
      const reporter = await jira.reporterOf(key);
      const handedBack = reporter ? await jira.assign(key, reporter) : false;
      return {
        ok: true as const,
        issueKey: key,
        decision: v.decision,
        decisionLabel: v.decisionLabel,
        commentPosted: true,
        handedBackToReporter: handedBack,
        message: format(lookup(t, handedBack ? 'action.recorded_handed_back' : 'action.recorded'), { issueKey: key }),
      };
    },
  };
}
