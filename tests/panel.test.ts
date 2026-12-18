import { beforeEach, describe, expect, it } from 'vitest';
import { AnswersStore, ANSWERS_PREFIX } from '../src/answers';
import { panelApi } from '../src/panel';
import { issueKeyOf } from '../src/resolvers';
import { Register } from '../src/storage';
import type { WorkItem } from '../src/jira';
import { MemoryStore, counterIds } from './helpers/memory-store';
import { FIXTURE_TERMS, sampleInstallation } from './fixtures/register';
import { PARSING } from './fixtures/parsing';

// Fixture installation: inverter TC-INV-1 (Testco, 60-month product terms) and panel TC-PNL-1 (no terms), installed
// 2024-03-01; workmanship 24 months → until 2026-02-28.
let store: MemoryStore;
let items: Record<string, WorkItem>;
let api: ReturnType<typeof panelApi>;

const item = (key: string, text: string, created = '2025-01-10T02:00:00.000+0000'): WorkItem => ({ key, summary: text.split('\n')[0]!, text, created });

beforeEach(async () => {
  store = new MemoryStore();
  const register = new Register(store, FIXTURE_TERMS, counterIds());
  await register.saveInstallation(sampleInstallation());
  items = {};
  api = panelApi({ register, answers: new AnswersStore(store), parsing: PARSING, fetchWorkItem: async (k) => items[k] ?? null });
});

const panel = async (key: string) => {
  const r = await api.getPanel(key);
  if (!r.ok) throw new Error(r.error);
  return r.view;
};

describe('work item panel: reading the report', () => {
  it('routes a labelled serial and cause to a manufacturer claim', async () => {
    items['SV-1'] = item('SV-1', 'Inverter offline\nSerial number: tc-inv-1\nCause: product defect');
    const v = await panel('SV-1');
    expect(v.result.decision).toBe('manufacturer_claim');
    expect(v.result.component?.serialNumber).toBe('TC-INV-1');
    expect(v).toMatchObject({ serialSource: 'label', causeSource: 'report', reportCause: 'product', site: 'Fixture site 1', termsSource: 'default' });
    expect(v.result.missingEvidence).toEqual(['label', 'receipt']);
  });

  it('finds a registered serial written anywhere in the text when no line is labelled', async () => {
    items['SV-2'] = item('SV-2', 'Hot spot on panel TC-PNL-1 near unit Z9-404\nCause: wiring');
    const v = await panel('SV-2');
    expect(v.serialSource).toBe('text');
    expect(v.result.decision).toBe('installer_workmanship');
    expect(v.result.serialNumber).toBe('TC-PNL-1');
  });

  it('uses the work item created date, in the terms time zone, when the text names no report date', async () => {
    // 2026-02-28T17:30Z is 1 March 01:30 in Kuala Lumpur: one day after workmanship ended.
    items['SV-3'] = item('SV-3', 'Serial: TC-PNL-1\nCause: installation', '2026-02-28T17:30:00.000+0000');
    const v = await panel('SV-3');
    expect(v.result.reportedOn).toBe('2026-03-01');
    expect(v.result.decision).toBe('out_of_warranty');
  });

  it('prefers a labelled report date over the created date', async () => {
    items['SV-4'] = item('SV-4', 'Serial: TC-PNL-1\nCause: installation\nReported on: 2026-02-28', '2026-03-05T00:00:00.000+0000');
    expect((await panel('SV-4')).result.decision).toBe('installer_workmanship');
  });

  it('asks for information when the labelled serial is not registered, and names it', async () => {
    items['SV-5'] = item('SV-5', 'Serial: QQ-000\nCause: product');
    const v = await panel('SV-5');
    expect(v.result.decision).toBe('needs_information');
    expect(v.result.reasons[0]).toEqual({ code: 'serial_not_registered', params: { serial: 'QQ-000' } });
  });

  it('asks for a serial number when the report has none', async () => {
    items['SV-6'] = item('SV-6', 'Customer says the system is quiet');
    const v = await panel('SV-6');
    expect(v.serialSource).toBe('none');
    expect(v.result.missingInformation).toEqual(['serial_number']);
  });

  it('asks for the cause when neither the report nor the team gives one and a warranty is still open', async () => {
    items['SV-7'] = item('SV-7', 'Serial: TC-INV-1');
    const v = await panel('SV-7');
    expect(v.causeSource).toBe('none');
    expect(v.result.missingInformation).toEqual(['fault_cause']);
  });

  it('reports a work item it cannot read or a missing key instead of guessing', async () => {
    expect(await api.getPanel('SV-404')).toEqual({ ok: false, error: 'issue_unreadable' });
    expect(await api.getPanel(null)).toEqual({ ok: false, error: 'no_issue' });
  });
});

describe('work item panel: the team\'s answers', () => {
  it('lets the panel choice override the cause in the report, and stores it per work item', async () => {
    items['SV-8'] = item('SV-8', 'Serial: TC-INV-1\nCause: product');
    const r = await api.saveAnswers('SV-8', { cause: 'installation', evidence: [] });
    expect(r.ok && r.view.result.decision).toBe('installer_workmanship');
    expect(r.ok && r.view.causeSource).toBe('panel');
    expect(store.data.get(ANSWERS_PREFIX + 'SV-8')).toEqual({ cause: 'installation', evidence: [] });
  });

  it('goes back to the report cause when the choice is cleared', async () => {
    items['SV-9'] = item('SV-9', 'Serial: TC-INV-1\nCause: product');
    await api.saveAnswers('SV-9', { cause: 'installation' });
    const r = await api.saveAnswers('SV-9', { cause: null });
    expect(r.ok && r.view.result.decision).toBe('manufacturer_claim');
  });

  it('counts ticked evidence and keeps only evidence ids the terms know', async () => {
    items['SV-10'] = item('SV-10', 'Serial: TC-INV-1\nCause: product');
    const r = await api.saveAnswers('SV-10', { evidence: ['label', 'label', 'made-up', 7] });
    expect(r.ok && r.view.answers.evidence).toEqual(['label']);
    expect(r.ok && r.view.result.missingEvidence).toEqual(['receipt']);
  });

  it('refuses to store answers for a malformed work item key', async () => {
    await expect(api.saveAnswers('not a key', {})).rejects.toThrow();
    expect(await api.saveAnswers(null, {})).toEqual({ ok: false, error: 'no_issue' });
  });
});

describe('work item panel: draft and context', () => {
  it('drafts in the viewer\'s language', async () => {
    items['SV-11'] = item('SV-11', 'Serial: TC-INV-1\nCause: product');
    const en = await api.getDraft('SV-11', 'en_US');
    const ms = await api.getDraft('SV-11', 'ms-MY');
    expect(en.ok && en.draft.subject).toContain('TC-INV-1');
    expect(ms.ok && ms.draft.subject).toContain('TC-INV-1');
    expect(en.ok && ms.ok && en.draft.body).not.toBe(ms.ok && ms.draft.body);
    expect(await api.getDraft('SV-404', 'en')).toEqual({ ok: false, error: 'issue_unreadable' });
  });

  it('takes the work item key from the Forge context only', () => {
    expect(issueKeyOf({ extension: { issue: { key: 'SV-1' } } })).toBe('SV-1');
    expect(issueKeyOf({})).toBeNull();
    expect(issueKeyOf(undefined)).toBeNull();
  });
});
