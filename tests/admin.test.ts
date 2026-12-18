import { describe, expect, it } from 'vitest';
import { adminApi } from '../src/admin';
import { Register } from '../src/storage';
import { MemoryStore, counterIds } from './helpers/memory-store';
import { FIXTURE_TERMS, sampleInstallation } from './fixtures/register';

const api = () => adminApi(new Register(new MemoryStore(), FIXTURE_TERMS, counterIds()));

describe('admin page resolvers', () => {
  it('returns the terms, their source and the installations', async () => {
    const r = await api().getAdminState();
    expect(r).toMatchObject({ ok: true, state: { source: 'default', installations: [] } });
  });

  it('registers, edits and removes an installation, returning the new state each time', async () => {
    const a = api();
    const created = await a.saveInstallation({ installation: sampleInstallation() });
    expect(created.ok && created.state.installations.map((i) => i.id)).toEqual(['inst-1']);
    const edited = await a.saveInstallation({ installation: { ...sampleInstallation(), site: 'Fixture site 2' }, id: 'inst-1' });
    expect(edited.ok && edited.state.installations[0]?.site).toBe('Fixture site 2');
    const removed = await a.deleteInstallation({ id: 'inst-1' });
    expect(removed.ok && removed.state.installations).toEqual([]);
  });

  it('returns problem codes for an invalid installation and for removing an unknown one', async () => {
    const a = api();
    expect(await a.saveInstallation({ installation: { site: ' ', components: [] } })).toEqual({
      ok: false,
      problems: [{ code: 'site_missing' }, { code: 'install_date_invalid' }, { code: 'components_missing' }],
    });
    expect(await a.deleteInstallation({ id: 42 })).toEqual({ ok: false, problems: [{ code: 'installation_missing' }] });
  });

  it('saves terms, reports every problem in a bad edit, and restores the defaults', async () => {
    const a = api();
    const saved = await a.saveTerms({ terms: { ...FIXTURE_TERMS, workmanship: { months: 36, evidence: [] } } });
    expect(saved.ok && saved.state).toMatchObject({ source: 'admin', terms: { workmanship: { months: 36 } } });
    const bad = await a.saveTerms({ terms: { ...FIXTURE_TERMS, timeZone: 'Mars/Base', workmanship: { months: 1.5, evidence: [] } } });
    expect(bad.ok).toBe(false);
    expect(!bad.ok && bad.termsProblems?.length).toBe(2);
    const reset = await a.resetTerms();
    expect(reset.ok && reset.state.source).toBe('default');
  });
});
