// Installation register lookups. The store itself is chosen by measurement (see docs/decisions); S1 uses the
// Forge Key-Value Store with one key per serial number.
import { kvs } from '@forge/kvs';
export { normaliseSerial } from '../engine/route';

export const INSTALLATION_PREFIX = 'installation:';

export async function findInstallationBySerial(serial: string): Promise<unknown | undefined> {
  return kvs.get(INSTALLATION_PREFIX + serial);
}
