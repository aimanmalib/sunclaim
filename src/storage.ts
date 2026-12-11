// Installation register lookups. The store itself is chosen by measurement (see docs/decisions); S1 uses the
// Forge Key-Value Store with one key per serial number.
import { kvs } from '@forge/kvs';

export const INSTALLATION_PREFIX = 'installation:';

/** Normalises a serial number the way it is stored: trimmed, upper-case, inner spaces removed. */
export function normaliseSerial(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const s = raw.trim().toUpperCase().replace(/\s+/g, '');
  return s.length > 0 ? s : null;
}

export async function findInstallationBySerial(serial: string): Promise<unknown | undefined> {
  return kvs.get(INSTALLATION_PREFIX + serial);
}
