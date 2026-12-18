// Admin page operations (jira:adminPage). Kept apart from the panel resolver: they run in their own Forge function,
// so the work item panel cannot call them. Each returns plain data the page renders; nothing here formats text.
import { TermsConfigError, type TermsConfig } from '../engine/terms';
import type { Installation } from '../engine/route';
import type { InstallationProblem } from '../engine/installation';
import { register as forgeRegister, type Register, type TermsSource } from './storage';

export interface AdminState {
  terms: TermsConfig;
  source: TermsSource;
  installations: Installation[];
}

export type AdminResult =
  | { ok: true; state: AdminState }
  | { ok: false; problems?: InstallationProblem[]; termsProblems?: string[] };

export function adminApi(register: Register = forgeRegister) {
  const state = async (): Promise<AdminState> => {
    const [{ terms, source }, installations] = await Promise.all([register.getTerms(), register.listInstallations()]);
    return { terms, source, installations };
  };
  const done = async (): Promise<AdminResult> => ({ ok: true, state: await state() });
  return {
    getAdminState: done,
    async saveTerms(payload: { terms?: unknown }): Promise<AdminResult> {
      try {
        await register.saveTerms(payload?.terms);
      } catch (e) {
        if (e instanceof TermsConfigError) return { ok: false, termsProblems: e.problems };
        throw e;
      }
      return done();
    },
    async resetTerms(): Promise<AdminResult> {
      await register.resetTerms();
      return done();
    },
    async saveInstallation(payload: { installation?: unknown; id?: unknown }): Promise<AdminResult> {
      const id = typeof payload?.id === 'string' && payload.id ? payload.id : undefined;
      const r = await register.saveInstallation(payload?.installation, id);
      return r.ok ? done() : { ok: false, problems: r.problems };
    },
    async deleteInstallation(payload: { id?: unknown }): Promise<AdminResult> {
      const ok = typeof payload?.id === 'string' && (await register.deleteInstallation(payload.id));
      return ok ? done() : { ok: false, problems: [{ code: 'installation_missing' }] };
    },
  };
}
