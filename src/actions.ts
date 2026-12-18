// Rovo actions. Each returns structured data so any agent (not only Sunclaim) can reuse it.
import { DECISIONS } from '../engine/index';
import { findInstallationBySerial, normaliseSerial } from './storage';

export interface LookupPayload {
  serialNumber?: unknown;
  context?: { jira?: { issueKey?: string } };
}

export type LookupResult =
  | { found: true; serialNumber: string; installation: unknown }
  | { found: false; serialNumber: string | null; reason: 'missing_serial' | 'not_registered'; decision: 'needs_information' };

export async function lookupInstallationCore(
  payload: LookupPayload,
  find: (serial: string) => Promise<unknown | null | undefined> = findInstallationBySerial,
): Promise<LookupResult> {
  const serial = normaliseSerial(payload?.serialNumber);
  if (!serial) return { found: false, serialNumber: null, reason: 'missing_serial', decision: DECISIONS[3] };
  const installation = await find(serial);
  if (installation === undefined || installation === null) {
    return { found: false, serialNumber: serial, reason: 'not_registered', decision: DECISIONS[3] };
  }
  return { found: true, serialNumber: serial, installation };
}

/** Forge entry point for the `lookup-installation` action. */
export async function lookupInstallation(payload: LookupPayload): Promise<LookupResult> {
  const result = await lookupInstallationCore(payload);
  console.log('lookup-installation', JSON.stringify({ issueKey: payload?.context?.jira?.issueKey ?? null, found: result.found }));
  return result;
}
