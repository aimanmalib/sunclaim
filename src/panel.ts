// Work item panel operations: read the fault report from the work item, find the installation, route it with the same
// engine the Rovo actions use, and draft the claim pack. Works on sites without Rovo. Nothing here formats text
// except the draft, which takes the viewer's message table.
import parsingConfig from '../config/report-parsing.json';
import { draftClaimPack, type ClaimPack } from '../engine/claim-pack';
import { extractReport, parseReportParsing, type ReportParsing } from '../engine/report-text';
import { routeClaim, type Installation, type RoutingResult } from '../engine/route';
import type { FaultCause } from '../engine/terms';
import { AnswersStore, type ReportAnswers } from './answers';
import { fetchWorkItem as forgeFetch, type FetchWorkItem, type WorkItem } from './jira';
import { forgeStore, register as forgeRegister, type Register, type TermsSource } from './storage';
import { messagesFor } from './i18n';

export interface PanelView {
  issueKey: string;
  summary: string;
  result: RoutingResult;
  site: string | null;
  /** Where the fault cause came from: the team's answer in the panel, a labelled line in the report, or nowhere. */
  causeSource: 'panel' | 'report' | 'none';
  /** The cause the report text names, shown next to the panel's choice. */
  reportCause: FaultCause | null;
  /** The serial number came from a labelled line, or was found in the text because it is in the register. */
  serialSource: 'label' | 'text' | 'none';
  answers: ReportAnswers;
  causes: string[];
  termsLabel: string;
  termsSource: TermsSource;
}

export type PanelError = { ok: false; error: 'no_issue' | 'issue_unreadable' };
export type PanelResult = { ok: true; view: PanelView } | PanelError;
type Assessment = { ok: true; view: PanelView; installation: Installation | null; item: WorkItem } | PanelError;

/** Facts stated outside the work item (by a person in Rovo chat); each one replaces what the report text says. */
export interface StatedFacts {
  serialNumber?: string | null;
  reportedOn?: string | null;
  faultCause?: FaultCause | null;
}

export interface PanelDeps {
  register?: Register;
  answers?: AnswersStore;
  fetchWorkItem?: FetchWorkItem;
  parsing?: ReportParsing;
}

/** Picks the installation: the first labelled serial that is registered, then the first registered serial in the text. */
async function findInstallation(register: Register, candidates: { serial: string; labelled: boolean }[]) {
  const ordered = [...candidates.filter((c) => c.labelled), ...candidates.filter((c) => !c.labelled)];
  for (const c of ordered) {
    const installation = await register.findInstallationBySerial(c.serial);
    if (installation) return { serial: c.serial, installation, source: c.labelled ? ('label' as const) : ('text' as const) };
  }
  const labelled = candidates.find((c) => c.labelled);
  return { serial: labelled?.serial ?? null, installation: null, source: labelled ? ('label' as const) : ('none' as const) };
}

export function panelApi(deps: PanelDeps = {}) {
  const register = deps.register ?? forgeRegister;
  const answersStore = deps.answers ?? new AnswersStore(forgeStore);
  const fetchWorkItem = deps.fetchWorkItem ?? forgeFetch;
  const parsing = deps.parsing ?? parseReportParsing(parsingConfig);

  async function assess(issueKey: string | null, facts: StatedFacts = {}): Promise<Assessment> {
    if (!issueKey) return { ok: false, error: 'no_issue' };
    const item = await fetchWorkItem(issueKey);
    if (!item) return { ok: false, error: 'issue_unreadable' };
    const { terms, source } = await register.getTerms();
    const extracted = extractReport(item.text, parsing);
    const answers = await answersStore.get(issueKey, terms.evidence);
    const candidates = facts.serialNumber ? [{ serial: facts.serialNumber, labelled: true }] : extracted.serials;
    const found = await findInstallation(register, candidates);
    const cause = facts.faultCause ?? answers.cause ?? extracted.cause;
    const reportedOn = facts.reportedOn ?? extracted.reportedOn ?? item.created;
    const result = routeClaim(
      { serialNumber: found.serial, reportedOn, faultCause: cause ?? 'unknown', evidence: answers.evidence },
      found.installation,
      terms,
    );
    const view: PanelView = {
      issueKey,
      summary: item.summary,
      result,
      site: found.installation?.site ?? null,
      causeSource: facts.faultCause || answers.cause ? 'panel' : extracted.cause ? 'report' : 'none',
      reportCause: extracted.cause,
      serialSource: found.source,
      answers,
      causes: terms.faultCauses,
      termsLabel: terms.label,
      termsSource: source,
    };
    return { ok: true, view, installation: found.installation, item };
  }

  const viewOnly = (r: Assessment): PanelResult => (r.ok ? { ok: true, view: r.view } : r);

  return {
    assess,
    async getPanel(issueKey: string | null): Promise<PanelResult> {
      return viewOnly(await assess(issueKey));
    },
    async saveAnswers(issueKey: string | null, raw: unknown): Promise<PanelResult> {
      if (!issueKey) return { ok: false, error: 'no_issue' };
      const { terms } = await register.getTerms();
      await answersStore.set(issueKey, raw, terms.evidence);
      return viewOnly(await assess(issueKey));
    },
    async getDraft(issueKey: string | null, locale: unknown): Promise<{ ok: true; draft: ClaimPack } | PanelError> {
      const r = await assess(issueKey);
      if (!r.ok) return r;
      const t = messagesFor(typeof locale === 'string' ? locale : null) as Record<string, string>;
      const draft = draftClaimPack({ result: r.view.result, installation: r.installation, issue: { key: r.view.issueKey, summary: r.item.summary } }, t);
      return { ok: true, draft };
    },
  };
}
