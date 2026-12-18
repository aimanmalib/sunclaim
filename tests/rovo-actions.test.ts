import { beforeEach, describe, expect, it } from 'vitest';
import en from '../locales/en.json';
import ms from '../locales/ms.json';
import { AnswersStore } from '../src/answers';
import type { DecisionJira } from '../src/jira-decision';
import { reporterAccountId } from '../src/jira-decision';
import type { WorkItem } from '../src/jira';
import { issueRefOf, rovoActions, statedFacts } from '../src/rovo-actions';
import { Register } from '../src/storage';
import { MemoryStore, counterIds } from './helpers/memory-store';
import { FIXTURE_TERMS, sampleInstallation } from './fixtures/register';
import { PARSING } from './fixtures/parsing';

// Fixture: inverter TC-INV-1 (Testco, 60-month product terms, evidence label + receipt) and panel TC-PNL-1 (no terms),
// installed 2024-03-01; workmanship 24 months → until 2026-02-28 (evidence photo).
let store: MemoryStore;
let items: Record<string, WorkItem>;
let calls: { comments: { key: string; lines: string[] }[]; assigned: { key: string; accountId: string }[] };
let reporter: string | null;
let commentOk: boolean;
let actions: ReturnType<typeof rovoActions>;

const item = (key: string, text: string, created = '2025-01-10T02:00:00.000+0000'): WorkItem => ({ key, summary: text.split('\n')[0]!, text, created });

beforeEach(async () => {
  store = new MemoryStore();
  const register = new Register(store, FIXTURE_TERMS, counterIds());
  await register.saveInstallation(sampleInstallation());
  items = {};
  calls = { comments: [], assigned: [] };
  reporter = 'acct-reporter';
  commentOk = true;
  const jira: DecisionJira = {
    async addComment(key, lines) {
      if (commentOk) calls.comments.push({ key, lines });
      return commentOk;
    },
    async reporterOf() {
      return reporter;
    },
    async assign(key, accountId) {
      calls.assigned.push({ key, accountId });
      return true;
    },
  };
  actions = rovoActions({ register, answers: new AnswersStore(store), parsing: PARSING, fetchWorkItem: async (k) => items[k] ?? null, jira });
});

describe('action inputs', () => {
  it('takes a named work item key first, then the conversation work item, then its numeric id', () => {
    expect(issueRefOf({ issueKey: ' sv-1 ', context: { jira: { issueKey: 'SV-2' } } })).toBe('SV-1');
    expect(issueRefOf({ issueKey: 'not a key', context: { jira: { issueKey: 'SV-2' } } })).toBe('SV-2');
    expect(issueRefOf({}, { jira: { issueKey: 7, issueId: 10042 } })).toBe('10042');
    expect(issueRefOf({ context: { jira: { issueId: '10043' } } })).toBe('10043');
    expect(issueRefOf({ context: { jira: { issueId: -1 } } })).toBeNull();
    expect(issueRefOf({})).toBeNull();
  });

  it('keeps only stated facts it understands; "unknown" states no cause', () => {
    expect(statedFacts({ serialNumber: ' tc-inv-1 ', reportedOn: '2025-01-10', faultCause: 'Product' })).toEqual({
      serialNumber: 'TC-INV-1',
      reportedOn: '2025-01-10',
      faultCause: 'product',
    });
    expect(statedFacts({ serialNumber: 42, reportedOn: ' ', faultCause: 'unknown' })).toEqual({ serialNumber: null, reportedOn: null, faultCause: null });
    expect(statedFacts({ faultCause: 'weather' }).faultCause).toBeNull();
  });
});

describe('route-claim action', () => {
  it('routes the named work item like the panel, with labelled text the agent can show', async () => {
    items['SV-1'] = item('SV-1', 'Inverter offline\nSerial number: tc-inv-1\nCause: product defect');
    const r = await actions.routeClaim({ issueKey: 'SV-1' });
    expect(r).toMatchObject({ ok: true, issueKey: 'SV-1', decision: 'manufacturer_claim', decisionLabel: en['decision.manufacturer_claim'], serialNumber: 'TC-INV-1' });
    if (!r.ok) throw new Error('expected a decision');
    expect(r.site).toBe('Fixture site 1');
    expect(r.component).toEqual({ type: en['component.inverter'], brand: 'Testco', model: null });
    expect(r.productWarranty).toEqual({ status: 'active', months: 60, endsOn: '2029-02-28' });
    expect(r.reasons[0]).toBe(en['reason.cause_product']);
    expect(r.requiredEvidence).toEqual([
      { id: 'label', label: 'label', attached: false },
      { id: 'receipt', label: 'receipt', attached: false },
    ]);
    expect(r.note).toBe(en['action.human_sends']);
  });

  it('uses the work item the conversation is on when no key is named', async () => {
    items['SV-2'] = item('SV-2', 'Hot spot\nSerial number: TC-PNL-1\nCause: wiring');
    expect(await actions.routeClaim({ context: { jira: { issueKey: 'SV-2' } } })).toMatchObject({ issueKey: 'SV-2', decision: 'installer_workmanship' });
    expect(await actions.routeClaim({}, { jira: { issueKey: 'SV-2' } })).toMatchObject({ issueKey: 'SV-2', decision: 'installer_workmanship' });
  });

  it('reports the work item key Jira returns when it was reached by id', async () => {
    items['10042'] = { ...item('SV-9', 'Inverter offline\nSerial number: TC-INV-1\nCause: product'), key: 'SV-9' };
    expect(await actions.routeClaim({}, { jira: { issueId: 10042 } })).toMatchObject({ issueKey: 'SV-9', decision: 'manufacturer_claim' });
  });

  it('lets a cause the person states replace the cause in the report, but not with "unknown"', async () => {
    items['SV-3'] = item('SV-3', 'Inverter offline\nSerial number: TC-INV-1\nCause: product defect');
    expect(await actions.routeClaim({ issueKey: 'SV-3', faultCause: 'installation' })).toMatchObject({ decision: 'installer_workmanship' });
    expect(await actions.routeClaim({ issueKey: 'SV-3', faultCause: 'unknown' })).toMatchObject({ decision: 'manufacturer_claim' });
  });

  it('lets a stated serial and report date replace what the report says', async () => {
    items['SV-4'] = item('SV-4', 'Inverter offline, no serial on the label\nCause: product');
    expect(await actions.routeClaim({ issueKey: 'SV-4' })).toMatchObject({ decision: 'needs_information' });
    expect(await actions.routeClaim({ issueKey: 'SV-4', serialNumber: 'tc-inv-1', reportedOn: '2030-01-01' })).toMatchObject({
      decision: 'out_of_warranty',
      reportedOn: '2030-01-01',
    });
  });

  it('routes stated facts without a work item', async () => {
    expect(await actions.routeClaim({ serialNumber: 'TC-INV-1', reportedOn: '2025-06-01', faultCause: 'product' })).toMatchObject({
      issueKey: null,
      decision: 'manufacturer_claim',
      site: 'Fixture site 1',
    });
    const noDate = await actions.routeClaim({ serialNumber: 'TC-INV-1', faultCause: 'product' });
    expect(noDate).toMatchObject({ decision: 'needs_information', missingInformation: [en['missing.report_date']] });
  });

  it('asks for the serial number when nothing names the installation', async () => {
    expect(await actions.routeClaim({})).toMatchObject({ ok: true, decision: 'needs_information', missingInformation: [en['missing.serial_number']] });
    expect(await actions.routeClaim({ serialNumber: 'ZZ-404', reportedOn: '2025-01-01' })).toMatchObject({
      decision: 'needs_information',
      missingInformation: [en['missing.installation_record']],
    });
  });

  it('answers Needs information when the work item cannot be read', async () => {
    expect(await actions.routeClaim({ issueKey: 'SV-404' })).toEqual({
      ok: false,
      error: 'issue_unreadable',
      issueKey: 'SV-404',
      decision: 'needs_information',
      decisionLabel: en['decision.needs_information'],
      message: en['action.issue_unreadable'].replace('{issueKey}', 'SV-404'),
    });
  });

  it('answers in Malay when asked to', async () => {
    items['SV-5'] = item('SV-5', 'Inverter offline\nSerial number: TC-INV-1\nCause: product');
    const r = await actions.routeClaim({ issueKey: 'SV-5', language: 'ms' });
    expect(r).toMatchObject({ decisionLabel: ms['decision.manufacturer_claim'], note: ms['action.human_sends'] });
    expect(await actions.routeClaim({ issueKey: 'SV-5' }, { locale: 'ms-MY' })).toMatchObject({ decisionLabel: ms['decision.manufacturer_claim'] });
  });
});

describe('list-missing-evidence action', () => {
  it('marks the evidence the team ticked in the panel as attached', async () => {
    items['SV-6'] = item('SV-6', 'Inverter offline\nSerial number: TC-INV-1\nCause: product');
    await new AnswersStore(store).set('SV-6', { evidence: ['label'] }, FIXTURE_TERMS.evidence);
    expect(await actions.listMissingEvidence({ issueKey: 'SV-6' })).toEqual({
      ok: true,
      issueKey: 'SV-6',
      decision: 'manufacturer_claim',
      decisionLabel: en['decision.manufacturer_claim'],
      missingInformation: [],
      requiredEvidence: [
        { id: 'label', label: 'label', attached: true },
        { id: 'receipt', label: 'receipt', attached: false },
      ],
      missingEvidence: ['receipt'],
      note: en['action.human_sends'],
    });
  });

  it('lists the missing facts when the decision is Needs information', async () => {
    items['SV-7'] = item('SV-7', 'Inverter offline\nSerial number: TC-INV-1');
    const r = await actions.listMissingEvidence({ issueKey: 'SV-7' });
    expect(r).toMatchObject({ decision: 'needs_information', missingInformation: [en['missing.fault_cause']], missingEvidence: [] });
  });
});

describe('draft-claim-pack action', () => {
  it('returns the same draft the panel shows, marked as a draft a person sends', async () => {
    items['SV-8'] = item('SV-8', 'Inverter offline\nSerial number: TC-INV-1\nCause: product');
    const r = await actions.draftClaimPack({ issueKey: 'SV-8' });
    expect(r).toMatchObject({ ok: true, issueKey: 'SV-8', decision: 'manufacturer_claim', note: en['action.human_sends'] });
    if (!r.ok) throw new Error('expected a draft');
    expect(r.subject.length).toBeGreaterThan(0);
    expect(r.body).toContain('SV-8');
    expect(r.body).toContain('TC-INV-1');
  });

  it('drafts an information request when the work item cannot be routed', async () => {
    expect(await actions.draftClaimPack({ issueKey: 'SV-404' })).toMatchObject({ ok: false, decision: 'needs_information' });
    expect(await actions.draftClaimPack({})).toMatchObject({ ok: true, decision: 'needs_information', issueKey: null });
  });
});

describe('record-decision action', () => {
  beforeEach(() => {
    items['SV-10'] = item('SV-10', 'Inverter offline\nSerial number: TC-INV-1\nCause: product');
  });

  it('changes nothing until the person has confirmed', async () => {
    for (const confirmed of [undefined, false, 'yes', 1]) {
      expect(await actions.recordDecision({ issueKey: 'SV-10', confirmed })).toMatchObject({ ok: false, error: 'not_confirmed', issueKey: 'SV-10' });
    }
    expect(await actions.recordDecision({ confirmed: true })).toMatchObject({ ok: false, error: 'no_issue' });
    expect(calls).toEqual({ comments: [], assigned: [] });
  });

  it('comments the decision with its reasons and missing evidence, then hands the work item back to the reporter', async () => {
    const r = await actions.recordDecision({ confirmed: true }, { jira: { issueKey: 'SV-10' } });
    expect(r).toMatchObject({ ok: true, issueKey: 'SV-10', decision: 'manufacturer_claim', commentPosted: true, handedBackToReporter: true });
    expect(calls.comments).toHaveLength(1);
    const lines = calls.comments[0]!.lines;
    expect(lines[0]).toBe(en['comment.title'].replace('{decision}', en['decision.manufacturer_claim']));
    expect(lines).toContain(`- ${en['reason.cause_product']}`);
    expect(lines).toContain(en['draft.evidence_missing']);
    expect(lines).toContain('- receipt');
    expect(lines.at(-1)).toBe(en['comment.footer']);
    expect(calls.assigned).toEqual([{ key: 'SV-10', accountId: 'acct-reporter' }]);
  });

  it('accepts the string "true" the way some agents send booleans', async () => {
    expect(await actions.recordDecision({ issueKey: 'SV-10', confirmed: 'true' })).toMatchObject({ ok: true });
  });

  it('keeps the comment but does not reassign when the work item has no reporter', async () => {
    reporter = null;
    const r = await actions.recordDecision({ issueKey: 'SV-10', confirmed: true });
    expect(r).toMatchObject({ ok: true, handedBackToReporter: false, message: en['action.recorded'].replace('{issueKey}', 'SV-10') });
    expect(calls.assigned).toEqual([]);
  });

  it('does not reassign when Jira refuses the comment', async () => {
    commentOk = false;
    expect(await actions.recordDecision({ issueKey: 'SV-10', confirmed: true })).toMatchObject({ ok: false, error: 'comment_failed' });
    expect(calls.assigned).toEqual([]);
  });

  it('writes nothing when the work item cannot be read', async () => {
    expect(await actions.recordDecision({ issueKey: 'SV-404', confirmed: true })).toMatchObject({ ok: false, error: 'issue_unreadable' });
    expect(calls).toEqual({ comments: [], assigned: [] });
  });
});

describe('reading the reporter', () => {
  it('returns the reporter account id or null', () => {
    expect(reporterAccountId({ fields: { reporter: { accountId: 'abc' } } })).toBe('abc');
    expect(reporterAccountId({ fields: { reporter: null } })).toBeNull();
    expect(reporterAccountId(null)).toBeNull();
  });
});
