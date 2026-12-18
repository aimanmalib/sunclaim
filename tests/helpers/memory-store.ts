// In-memory stand-in for the Forge Key-Value Store, with the same get/set/delete semantics (missing key = undefined).
import type { KeyValueStore } from '../../src/storage';

export class MemoryStore implements KeyValueStore {
  readonly data = new Map<string, unknown>();
  async get(key: string) {
    return this.data.has(key) ? structuredClone(this.data.get(key)) : undefined;
  }
  async set(key: string, value: unknown) {
    this.data.set(key, structuredClone(value));
  }
  async delete(key: string) {
    this.data.delete(key);
  }
}

/** Deterministic ids: inst-1, inst-2, … */
export const counterIds = () => {
  let n = 0;
  return () => `inst-${++n}`;
};
