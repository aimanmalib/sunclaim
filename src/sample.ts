// "Load sample" / "Remove sample" on the admin page (docs/decisions/0017): registers the fictional installations of
// config/sample-data.json and creates the fictional fault reports as work items in a project the admin picks. What
// was created is remembered under sample:loaded, so "Remove sample" removes exactly that and nothing the team typed.
import rawSample from '../config/sample-data.json';
import { parseSampleData, sampleLocale, type SampleData, type SampleLocale } from '../engine/sample';
import { ANSWERS_PREFIX } from './answers';
import { forgeSampleJira, type ProjectRef, type SampleJira } from './jira-write';
import { forgeStore, register as forgeRegister, type KeyValueStore, type Register } from './storage';

export const SAMPLE_KEY = 'sample:loaded';

/**
 * The Load sample request as the resolver gets it: the page sends the admin's Jira language; when it does not, the
 * resolver context's locale is used, so a Malay admin never gets English reports by accident.
 */
export function loadRequest(payload: unknown, context: unknown): { projectKey?: unknown; locale?: unknown } {
  const p = (payload ?? {}) as { projectKey?: unknown; locale?: unknown };
  const fromContext = (context as { locale?: unknown } | null | undefined)?.locale;
  const locale = typeof p.locale === 'string' && p.locale !== '' ? p.locale : fromContext;
  return { projectKey: p.projectKey, locale };
}

export interface SampleRecord {
  projectKey: string;
  locale: SampleLocale;
  installationIds: string[];
  workItems: string[];
  loadedAt: string;
}

/** A record whose work items are still in Jira while its installations are gone. */
export const needsRestore = (rec: SampleRecord): boolean => rec.installationIds.length === 0 && rec.workItems.length > 0;

export interface SampleState {
  loaded: SampleRecord | null;
  projects: ProjectRef[];
  installationCount: number;
  reportCount: number;
}

export type SampleError =
  | 'already_loaded' | 'not_loaded' | 'nothing_to_restore' | 'project_unknown' | 'serial_taken' | 'sample_invalid' | 'no_issue_type'
  | 'create_failed';

export interface RemovedSummary {
  workItems: string[];
  installations: number;
  /** Work items Jira would not delete (for example, no delete permission); the admin removes them by hand. */
  keptWorkItems: string[];
}

export type SampleResult =
  | { ok: true; state: SampleState; removed?: RemovedSummary }
  | { ok: false; error: SampleError; serials?: string[] };

export interface SampleDeps {
  register?: Register;
  store?: KeyValueStore;
  jira?: SampleJira;
  data?: SampleData;
  now?: () => Date;
}

export function sampleApi(deps: SampleDeps = {}) {
  const register = deps.register ?? forgeRegister;
  const store = deps.store ?? forgeStore;
  const jira = deps.jira ?? forgeSampleJira;
  const data = deps.data ?? parseSampleData(rawSample);
  const now = deps.now ?? (() => new Date());

  const record = async (): Promise<SampleRecord | null> => {
    const raw = await store.get(SAMPLE_KEY);
    return raw && typeof raw === 'object' ? (raw as SampleRecord) : null;
  };
  const state = async (): Promise<SampleState> => ({
    loaded: await record(),
    projects: await jira.listProjects(),
    installationCount: data.installations.length,
    reportCount: data.reports.length,
  });

  /**
   * Removes what a record lists. When Jira would not delete a work item, the record shrinks to what is left and the
   * installations stay, so the work items still there keep their decisions (docs/decisions/0026).
   */
  async function removeRecord(rec: SampleRecord): Promise<RemovedSummary> {
    const removed: string[] = [];
    const kept: string[] = [];
    for (const key of rec.workItems) {
      if (await jira.deleteWorkItem(key)) {
        removed.push(key);
        await store.delete(ANSWERS_PREFIX + key);
      } else kept.push(key);
    }
    if (kept.length > 0) {
      await store.set(SAMPLE_KEY, { ...rec, workItems: kept });
      return { workItems: removed, installations: 0, keptWorkItems: kept };
    }
    let installations = 0;
    for (const id of rec.installationIds) if (await register.deleteInstallation(id)) installations += 1;
    await store.delete(SAMPLE_KEY);
    return { workItems: removed, installations, keptWorkItems: kept };
  }

  /** Registers every sample installation; on the first refusal removes the ones it saved and names the problem. */
  async function registerAll(): Promise<{ ok: true; ids: string[] } | { ok: false; error: SampleError; serials?: string[] }> {
    const ids: string[] = [];
    for (const inst of data.installations) {
      const { ref: _ref, ...fields } = inst;
      const saved = await register.saveInstallation(fields);
      if (!saved.ok) {
        for (const id of ids) await register.deleteInstallation(id);
        const serials = saved.problems.map((p) => p.serial).filter((s): s is string => Boolean(s));
        return serials.length > 0 ? { ok: false, error: 'serial_taken', serials } : { ok: false, error: 'sample_invalid' };
      }
      ids.push(saved.installation.id);
    }
    return { ok: true, ids };
  }

  return {
    getState: async (): Promise<SampleResult> => ({ ok: true, state: await state() }),

    async load(payload: { projectKey?: unknown; locale?: unknown }): Promise<SampleResult> {
      if (await record()) return { ok: false, error: 'already_loaded' };
      const projectKey = typeof payload?.projectKey === 'string' ? payload.projectKey : '';
      if (!(await jira.listProjects()).some((p) => p.key === projectKey)) return { ok: false, error: 'project_unknown' };
      const issueType = await jira.issueTypeFor(projectKey);
      if (!issueType) return { ok: false, error: 'no_issue_type' };
      const locale = sampleLocale(payload?.locale);
      const rec: SampleRecord = { projectKey, locale, installationIds: [], workItems: [], loadedAt: now().toISOString() };

      const registered = await registerAll();
      if (!registered.ok) return registered;
      rec.installationIds = registered.ids;
      await store.set(SAMPLE_KEY, rec);
      for (const report of data.reports) {
        const text = report[locale];
        const key = await jira.createWorkItem(projectKey, issueType, text.summary, text.lines);
        if (!key) {
          await removeRecord(rec);
          return { ok: false, error: 'create_failed' };
        }
        rec.workItems.push(key);
        await store.set(SAMPLE_KEY, rec);
      }
      return { ok: true, state: await state() };
    },

    /**
     * Registers the sample installations again for sample work items that are still there without them (an earlier
     * Remove sample deleted the installations but Jira kept the work items), so those work items get their decisions back.
     */
    async restore(): Promise<SampleResult> {
      const rec = await record();
      if (!rec) return { ok: false, error: 'not_loaded' };
      if (!needsRestore(rec)) return { ok: false, error: 'nothing_to_restore' };
      const registered = await registerAll();
      if (!registered.ok) return registered;
      await store.set(SAMPLE_KEY, { ...rec, installationIds: registered.ids });
      return { ok: true, state: await state() };
    },

    async remove(): Promise<SampleResult> {
      const rec = await record();
      if (!rec) return { ok: false, error: 'not_loaded' };
      const removed = await removeRecord(rec);
      return { ok: true, state: await state(), removed };
    },
  };
}
