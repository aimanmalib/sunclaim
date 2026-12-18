/**
 * Sunclaim routing engine — pure TypeScript, no Forge imports.
 * The same module is used by the Jira panel, the Rovo actions and the public site.
 */

/** The four outcomes a fault report can be routed to. Order is stable and shown to users. */
export const DECISIONS = [
  'manufacturer_claim',
  'installer_workmanship',
  'out_of_warranty',
  'needs_information',
] as const;

export type Decision = (typeof DECISIONS)[number];

export function isDecision(value: unknown): value is Decision {
  return typeof value === 'string' && (DECISIONS as readonly string[]).includes(value);
}

export * from './dates';
export * from './terms';
export * from './route';
export * from './installation';
export { renderRoutingDoc } from './routing-doc';
export * from './text';
export * from './report-text';
export * from './claim-pack';
export * from './sample';
