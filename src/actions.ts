// Rovo actions. Each returns structured data so any agent (not only Sunclaim) can reuse it.
import { DECISIONS } from '../engine/index';
import { rovoActions, type ActionContext, type ActionPayload } from './rovo-actions';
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

type Named = 'routeClaim' | 'listMissingEvidence' | 'draftClaimPack' | 'recordDecision';

/** Forge entry point for one routing action: runs it and logs the work item and decision (never the report text). */
function entry(action: string, name: Named) {
  return async (payload: ActionPayload, context?: ActionContext) => {
    const result = await rovoActions()[name](payload, context);
    const r = result as { ok: boolean; issueKey?: unknown; decision?: unknown; error?: unknown };
    console.log(action, JSON.stringify({ issueKey: r.issueKey ?? null, ok: r.ok, decision: r.decision ?? null, error: r.error ?? null }));
    return result;
  };
}

export const routeClaimAction = entry('route-claim', 'routeClaim');
export const listMissingEvidenceAction = entry('list-missing-evidence', 'listMissingEvidence');
export const draftClaimPackAction = entry('draft-claim-pack', 'draftClaimPack');
export const recordDecisionAction = entry('record-decision', 'recordDecision');
