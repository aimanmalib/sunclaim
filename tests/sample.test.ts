import { describe, expect, it } from 'vitest';
import en from '../locales/en.json';
import ms from '../locales/ms.json';
import { parseSampleData, SampleDataError, sampleLocale, sampleReportText } from '../engine/index';
import { ANSWERS_PREFIX } from '../src/answers';
import { pickIssueType, projectsFrom } from '../src/jira-write';
import { textToAdf, adfToText } from '../src/adf';
import { loadRequest, SAMPLE_KEY, type SampleRecord } from '../src/sample';
import { dateInZone, defaultProjectKey, keptText, loadedText, removalLines, restoreText, sampleErrorText } from '../src/frontend/admin/sample-text';
import { SAMPLE, sampleDecisions, sampleWorld } from './helpers/sample-run';

const ownInstallation = (serial: string) => ({
  site: 'Team site', installedOn: '2024-01-01', components: [{ type: 'panel', brand: 'Arunel', serialNumber: serial }],
});

describe('sample data file', () => {
  it('is fictional and labelled, and gives the same decisions in English and Malay', async () => {
    expect(SAMPLE.installations.every((i) => i.site.startsWith('Sample site'))).toBe(true);
    expect(SAMPLE.installations.flatMap((i) => i.components).every((c) => c.model?.endsWith('(sample)'))).toBe(true);
    const [enRows, msRows] = await Promise.all([sampleDecisions('en'), sampleDecisions('ms')]);
    expect(msRows.map((r) => [r.serial, r.decision])).toEqual(enRows.map((r) => [r.serial, r.decision]));
    expect(msRows[0]!.summary).not.toBe(enRows[0]!.summary);
  });

  it('rejects a sample file without reports, with repeated refs or with an empty language', () => {
    expect(() => parseSampleData({ installations: [] })).toThrow(SampleDataError);
    const one = { ref: 'X', en: { summary: 's', lines: ['l'] }, ms: { summary: 's', lines: ['l'] } };
    const inst = { ref: 'X', site: 's', installedOn: '2024-01-01', components: [{}] };
    expect(() => parseSampleData({ installations: [inst], reports: [one] })).toThrow(/ref must be unique/);
    expect(() => parseSampleData({ installations: [{ ...inst, ref: 'A' }], reports: [{ ...one, ms: { summary: '', lines: [] } }] }))
      .toThrow(/ms\.summary.*ms\.lines/);
  });

  it('picks the admin\'s language when the sample has it, otherwise English', () => {
    expect(sampleLocale('ms-MY')).toBe('ms');
    expect(sampleLocale('en_GB')).toBe('en');
    expect(sampleLocale('fr-FR')).toBe('en');
    expect(sampleLocale(undefined)).toBe('en');
    expect(sampleReportText(SAMPLE.reports[0]!, 'ms').split('\n')[0]).toBe(SAMPLE.reports[0]!.ms.summary);
  });
});

describe('Load sample', () => {
  it('creates the reports in Malay for a Malay admin, with the same five decisions as in English', async () => {
    const w = sampleWorld();
    // What the resolver passes on when the page sends no language: the Forge context's locale.
    const r = await w.sample.load(loadRequest({ projectKey: 'SV' }, { locale: 'ms_MY' }));
    expect(r.ok).toBe(true);
    const items = [...w.jira.items.values()];
    expect(items.map((i) => i.summary)).toEqual(SAMPLE.reports.map((rep) => rep.ms.summary));
    expect((w.store.data.get(SAMPLE_KEY) as SampleRecord).locale).toBe('ms');
    const decisions = [];
    for (const item of items) {
      const p = await w.panel.getPanel(item.key);
      if (p.ok) decisions.push(p.view.result.decision);
    }
    const english = await sampleDecisions('en');
    expect(decisions).toHaveLength(SAMPLE.reports.length);
    expect(decisions).toEqual(english.map((row) => row.decision));
  });

  it('takes the language the page sends first, then the resolver context, otherwise English', () => {
    expect(loadRequest({ projectKey: 'SV', locale: 'ms-MY' }, { locale: 'en_US' })).toEqual({ projectKey: 'SV', locale: 'ms-MY' });
    expect(loadRequest({ projectKey: 'SV', locale: null }, { locale: 'ms_MY' }).locale).toBe('ms_MY');
    expect(loadRequest(undefined, undefined)).toEqual({ projectKey: undefined, locale: undefined });
  });

  it('registers every installation and creates every report as a work item, and remembers both', async () => {
    const w = sampleWorld();
    const r = await w.sample.load({ projectKey: 'SV', locale: 'en' });
    expect(r.ok).toBe(true);
    expect(await w.register.listInstallations()).toHaveLength(SAMPLE.installations.length);
    expect(w.jira.items.size).toBe(SAMPLE.reports.length);
    const rec = w.store.data.get(SAMPLE_KEY) as SampleRecord;
    expect(rec).toMatchObject({ projectKey: 'SV', locale: 'en', loadedAt: '2026-12-18T02:00:00.000Z' });
    expect(rec.workItems).toEqual([...w.jira.items.keys()]);
    expect(r.ok && r.state.loaded).toEqual(rec);
  });

  it('refuses a second load, an unknown project and a project without a work item type', async () => {
    const w = sampleWorld();
    expect(await w.sample.load({ projectKey: 'NOPE' })).toEqual({ ok: false, error: 'project_unknown' });
    w.jira.issueType = null;
    expect(await w.sample.load({ projectKey: 'SV' })).toEqual({ ok: false, error: 'no_issue_type' });
    w.jira.issueType = '10001';
    await w.sample.load({ projectKey: 'SV' });
    expect(await w.sample.load({ projectKey: 'SV' })).toEqual({ ok: false, error: 'already_loaded' });
    expect(w.jira.items.size).toBe(SAMPLE.reports.length);
  });

  it('loads nothing when a sample serial is already registered, and names it', async () => {
    const w = sampleWorld();
    const taken = SAMPLE.installations[2]!.components[0]!.serialNumber;
    await w.register.saveInstallation(ownInstallation(taken));
    expect(await w.sample.load({ projectKey: 'SV' })).toEqual({ ok: false, error: 'serial_taken', serials: [taken] });
    expect((await w.register.listInstallations()).map((i) => i.site)).toEqual(['Team site']);
    expect(w.jira.items.size).toBe(0);
    expect(w.store.data.has(SAMPLE_KEY)).toBe(false);
  });

  it('rolls back work items and installations when Jira stops creating work items part way', async () => {
    const w = sampleWorld();
    w.jira.createLimit = 2;
    expect(await w.sample.load({ projectKey: 'SV' })).toEqual({ ok: false, error: 'create_failed' });
    expect(w.jira.items.size).toBe(0);
    expect(await w.register.listInstallations()).toEqual([]);
    expect(w.store.data.has(SAMPLE_KEY)).toBe(false);
  });
});

/** The panel decision of every work item Jira still has, in key order. */
async function decisionsIn(w: ReturnType<typeof sampleWorld>): Promise<string[]> {
  const out: string[] = [];
  for (const key of [...w.jira.items.keys()].sort()) {
    const r = await w.panel.getPanel(key);
    out.push(r.ok ? r.view.result.decision : `error:${r.error}`);
  }
  return out;
}

describe('Remove sample', () => {
  it('deletes the sample work items, installations and panel answers, and nothing the team added', async () => {
    const w = sampleWorld();
    await w.register.saveInstallation(ownInstallation('TEAM-0001'));
    await w.sample.load({ projectKey: 'SV' });
    const first = [...w.jira.items.keys()][0]!;
    await w.panel.saveAnswers(first, { cause: 'installation' });
    await w.store.set(ANSWERS_PREFIX + 'SV-999', { cause: 'product', evidence: [] });

    const r = await w.sample.remove();
    expect(r.ok && r.removed).toEqual({ workItems: [first, 'SV-2', 'SV-3', 'SV-4', 'SV-5'], installations: SAMPLE.installations.length, keptWorkItems: [] });
    expect(w.jira.items.size).toBe(0);
    expect((await w.register.listInstallations()).map((i) => i.site)).toEqual(['Team site']);
    expect(w.store.data.has(ANSWERS_PREFIX + first)).toBe(false);
    expect(w.store.data.has(ANSWERS_PREFIX + 'SV-999')).toBe(true);
    expect(w.store.data.has(SAMPLE_KEY)).toBe(false);
    expect(await w.sample.remove()).toEqual({ ok: false, error: 'not_loaded' });
  });

  it('keeps the installations while Jira keeps a sample work item, so it keeps its decision; a second press finishes the job', async () => {
    const w = sampleWorld();
    await w.sample.load({ projectKey: 'SV' });
    const before = await decisionsIn(w);
    w.jira.undeletable.add('SV-1');
    const r = await w.sample.remove();
    expect(r.ok && r.removed).toEqual({ workItems: ['SV-2', 'SV-3', 'SV-4', 'SV-5'], installations: 0, keptWorkItems: ['SV-1'] });
    expect(r.ok && r.state.loaded?.workItems).toEqual(['SV-1']);
    expect(await w.register.listInstallations()).toHaveLength(SAMPLE.installations.length);
    expect((await decisionsIn(w))[0]).toEqual(before[0]);
    expect(await w.sample.restore()).toEqual({ ok: false, error: 'nothing_to_restore' });
    w.jira.undeletable.clear();
    const again = await w.sample.remove();
    expect(again.ok && again.removed).toEqual({ workItems: ['SV-1'], installations: SAMPLE.installations.length, keptWorkItems: [] });
    expect(await w.register.listInstallations()).toEqual([]);
  });

  it('restores the installations of a record an earlier version left with work items only, and their decisions come back', async () => {
    const w = sampleWorld();
    await w.sample.load({ projectKey: 'SV' });
    const before = await decisionsIn(w);
    const rec = (await w.store.get(SAMPLE_KEY)) as SampleRecord;
    for (const id of rec.installationIds) await w.register.deleteInstallation(id);
    await w.store.set(SAMPLE_KEY, { ...rec, installationIds: [] });
    expect(await decisionsIn(w)).not.toEqual(before);

    const r = await w.sample.restore();
    expect(r.ok && r.state.loaded?.installationIds).toHaveLength(SAMPLE.installations.length);
    expect(r.ok && r.state.loaded?.workItems).toEqual(rec.workItems);
    expect(await decisionsIn(w)).toEqual(before);
    expect(await w.sample.restore()).toEqual({ ok: false, error: 'nothing_to_restore' });
  });

  it('restores nothing without a record, and nothing when a sample serial is taken meanwhile', async () => {
    const w = sampleWorld();
    expect(await w.sample.restore()).toEqual({ ok: false, error: 'not_loaded' });
    await w.store.set(SAMPLE_KEY, { projectKey: 'SV', locale: 'en', installationIds: [], workItems: ['SV-9'], loadedAt: '2026-12-19T04:00:00.000Z' });
    const serial = SAMPLE.installations[1]!.components[0]!.serialNumber;
    await w.register.saveInstallation(ownInstallation(serial));
    const r = await w.sample.restore();
    expect(r).toEqual({ ok: false, error: 'serial_taken', serials: [serial] });
    expect((await w.register.listInstallations()).map((i) => i.site)).toEqual(['Team site']);
  });
});

describe('sample tab sentences and Jira helpers', () => {
  const rec: SampleRecord = { projectKey: 'SV', locale: 'en', installationIds: ['a', 'b'], workItems: ['SV-1', 'SV-2'], loadedAt: '2026-12-18T02:00:00.000Z' };

  it('lists what Remove sample deletes, in both languages', () => {
    expect(removalLines(en, rec)).toEqual([
      '2 work items: SV-1, SV-2',
      '2 sample installations and their serial numbers',
      en['admin.sample.remove_answers'],
    ]);
    expect(removalLines(ms, rec)[0]).toBe('2 item kerja: SV-1, SV-2');
    expect(removalLines(en, { ...rec, installationIds: [] })).toHaveLength(2);
  });

  it('turns every loader error into a sentence and names kept work items', () => {
    for (const e of ['already_loaded', 'not_loaded', 'nothing_to_restore', 'project_unknown', 'serial_taken', 'sample_invalid', 'no_issue_type', 'create_failed'] as const) {
      expect(sampleErrorText(en, e)).not.toContain('admin.sample');
      expect(sampleErrorText(ms, e)).not.toBe(sampleErrorText(en, e));
    }
    expect(sampleErrorText(en, 'serial_taken', ['AR-1', 'QX-2'])).toContain('AR-1, QX-2');
    expect(keptText(en, { workItems: [], installations: 0, keptWorkItems: ['SV-3'] })).toContain('SV-3');
    expect(keptText(en, { workItems: ['SV-1'], installations: 1, keptWorkItems: [] })).toBeNull();
  });

  it('asks to restore only a record whose work items are left without installations, in both languages', () => {
    expect(restoreText(en, rec)).toBeNull();
    expect(restoreText(en, { ...rec, workItems: [], installationIds: [] })).toBeNull();
    const left = { ...rec, installationIds: [] };
    expect(restoreText(en, left)).toContain('SV-1, SV-2');
    expect(restoreText(ms, left)).toContain('SV-1, SV-2');
    expect(restoreText(ms, left)).not.toBe(restoreText(en, left));
  });

  it('picks a standard work item type, never a sub-task', () => {
    expect(pickIssueType({ issueTypes: [{ id: '1', subtask: true, hierarchyLevel: -1 }, { id: '2', subtask: false, hierarchyLevel: 1 }, { id: '3', subtask: false, hierarchyLevel: 0 }] })).toBe('3');
    expect(pickIssueType({ values: [{ id: '7', subtask: false }] })).toBe('7');
    expect(pickIssueType({ issueTypes: [{ id: '1', subtask: true }] })).toBeNull();
    expect(pickIssueType(null)).toBeNull();
  });

  it('writes the report lines as paragraphs the panel reads back line by line', () => {
    const lines = ['Serial number: VT-10-0045', 'Cause: product', ' '];
    expect(adfToText(textToAdf(lines))).toBe('Serial number: VT-10-0045\nCause: product');
  });
});

describe('loaded date in the admin time zone', () => {
  const at = '2026-12-18T23:26:04.000Z';
  it('uses the admin time zone, not UTC', () => {
    expect(dateInZone(at, 'Asia/Kuala_Lumpur')).toBe('2026-12-19');
    expect(dateInZone(at, 'UTC')).toBe('2026-12-18');
  });
  it('falls back to a labelled UTC date without a usable zone', () => {
    expect(dateInZone(at)).toBe('2026-12-18 UTC');
    expect(dateInZone(at, null)).toBe('2026-12-18 UTC');
    expect(dateInZone(at, 'Not/AZone')).toBe('2026-12-18 UTC');
  });
  it('puts the zoned date into the loaded sentence', () => {
    const rec: SampleRecord = { projectKey: 'SV', locale: 'en', installationIds: ['i1'], workItems: ['SV-1'], loadedAt: at };
    expect(loadedText(en, rec, 'Asia/Kuala_Lumpur')).toContain('2026-12-19');
  });
});

describe('project the Sample data tab selects first', () => {
  it('prefers the first software project over a business project listed before it', () => {
    const projects = [
      { key: 'CUT', name: 'Business', type: 'business' },
      { key: 'DEMO', name: 'Software', type: 'software' },
      { key: 'LAST', name: 'Software too', type: 'software' },
    ];
    expect(defaultProjectKey(projects)).toBe('DEMO');
  });
  it('falls back to the first project when none is software, and to none for an empty list', () => {
    expect(defaultProjectKey([{ key: 'A', name: 'A', type: 'business' }, { key: 'B', name: 'B' }])).toBe('A');
    expect(defaultProjectKey([])).toBeNull();
  });
  it('reads the project type from the project search response', () => {
    const body = { values: [{ key: 'CUT', name: 'C', projectTypeKey: 'business' }, { key: 'DEMO', projectTypeKey: 'software' }, { key: 'X', name: 'X' }] };
    expect(projectsFrom(body)).toEqual([
      { key: 'CUT', name: 'C', type: 'business' },
      { key: 'DEMO', name: 'DEMO', type: 'software' },
      { key: 'X', name: 'X' },
    ]);
    expect(defaultProjectKey(projectsFrom(body))).toBe('DEMO');
    expect(projectsFrom(null)).toEqual([]);
  });
});
