// Installation register and warranty terms in the Forge Key-Value Store (docs/decisions/0012). Key layout:
//   installation:<SERIAL> → installation id      install:<id> → installation record
//   index:installations   → [installation ids]   terms:active → admin override of config/warranty-terms.json
// The store is passed in, so tests run against an in-memory map and the app against @forge/kvs.
import { kvs } from '@forge/kvs';
import defaults from '../config/warranty-terms.json';
import { checkInstallation, type InstallationProblem } from '../engine/installation';
import { normaliseSerial, type Installation } from '../engine/route';
import { parseTermsConfig, type TermsConfig } from '../engine/terms';
export { normaliseSerial } from '../engine/route';

export interface KeyValueStore {
  get(key: string): Promise<unknown>;
  set(key: string, value: unknown): Promise<void>;
  delete(key: string): Promise<void>;
}

export const SERIAL_PREFIX = 'installation:';
export const RECORD_PREFIX = 'install:';
export const INDEX_KEY = 'index:installations';
export const TERMS_KEY = 'terms:active';

export type TermsSource = 'default' | 'admin';
export type SaveInstallationResult = { ok: true; installation: Installation } | { ok: false; problems: InstallationProblem[] };

export const forgeStore: KeyValueStore = {
  get: (key) => kvs.get(key),
  set: (key, value) => kvs.set(key, value as never),
  delete: (key) => kvs.delete(key),
};

const newId = (): string => `inst-${globalThis.crypto.randomUUID()}`;

export class Register {
  constructor(
    private readonly store: KeyValueStore = forgeStore,
    private readonly defaultTerms: unknown = defaults,
    private readonly makeId: () => string = newId,
  ) {}

  /** Admin terms when saved and still valid, otherwise the defaults from config/. */
  async getTerms(): Promise<{ terms: TermsConfig; source: TermsSource }> {
    const saved = await this.store.get(TERMS_KEY);
    if (saved !== undefined && saved !== null) {
      try {
        return { terms: parseTermsConfig(saved), source: 'admin' };
      } catch {
        // A stored copy that no longer validates (e.g. after an engine change) falls back to the defaults.
      }
    }
    return { terms: parseTermsConfig(this.defaultTerms), source: 'default' };
  }

  /** Validates and stores an admin edit; throws TermsConfigError listing every problem. */
  async saveTerms(raw: unknown): Promise<TermsConfig> {
    const terms = parseTermsConfig(raw);
    await this.store.set(TERMS_KEY, terms);
    return terms;
  }

  async resetTerms(): Promise<void> {
    await this.store.delete(TERMS_KEY);
  }

  private async ids(): Promise<string[]> {
    const raw = await this.store.get(INDEX_KEY);
    return Array.isArray(raw) ? raw.filter((v): v is string => typeof v === 'string') : [];
  }

  async getInstallation(id: string): Promise<Installation | null> {
    const raw = await this.store.get(RECORD_PREFIX + id);
    return raw && typeof raw === 'object' ? (raw as Installation) : null;
  }

  async listInstallations(): Promise<Installation[]> {
    const records = await Promise.all((await this.ids()).map((id) => this.getInstallation(id)));
    return records.filter((r): r is Installation => r !== null);
  }

  async findInstallationBySerial(raw: unknown): Promise<Installation | null> {
    const serial = normaliseSerial(raw);
    if (!serial) return null;
    const id = await this.store.get(SERIAL_PREFIX + serial);
    return typeof id === 'string' ? this.getInstallation(id) : null;
  }

  /** Creates (no `id`) or replaces (existing `id`) an installation after validation against the current terms. */
  async saveInstallation(raw: unknown, id?: string): Promise<SaveInstallationResult> {
    const existing = id ? await this.getInstallation(id) : null;
    if (id && !existing) return { ok: false, problems: [{ code: 'installation_missing' }] };
    const all = await this.listInstallations();
    const taken = new Map<string, string>();
    for (const inst of all) for (const c of inst.components) taken.set(c.serialNumber, inst.id);
    const { terms } = await this.getTerms();
    const check = checkInstallation(raw, terms, id ?? this.makeId(), taken);
    if (!check.ok) return check;
    const inst = check.installation;
    const keep = new Set(inst.components.map((c) => c.serialNumber));
    for (const c of existing?.components ?? []) if (!keep.has(c.serialNumber)) await this.store.delete(SERIAL_PREFIX + c.serialNumber);
    await this.store.set(RECORD_PREFIX + inst.id, inst);
    for (const serial of keep) await this.store.set(SERIAL_PREFIX + serial, inst.id);
    const ids = await this.ids();
    if (!ids.includes(inst.id)) await this.store.set(INDEX_KEY, [...ids, inst.id]);
    return { ok: true, installation: inst };
  }

  /** Removes an installation, its serial keys and its index entry. Returns false when it did not exist. */
  async deleteInstallation(id: string): Promise<boolean> {
    const inst = await this.getInstallation(id);
    if (!inst) return false;
    for (const c of inst.components) await this.store.delete(SERIAL_PREFIX + c.serialNumber);
    await this.store.delete(RECORD_PREFIX + id);
    await this.store.set(INDEX_KEY, (await this.ids()).filter((v) => v !== id));
    return true;
  }
}

/** The register backed by the Forge Key-Value Store of the site the app is installed on. */
export const register = new Register();

export async function findInstallationBySerial(serial: string): Promise<Installation | null> {
  return register.findInstallationBySerial(serial);
}
