// Routing: serial → component → age → terms → one of four decisions, with reasons, missing evidence and expiry dates.
// Deterministic: the same report, installation and terms always give the same result. docs/ROUTING.md is generated
// from `decide` below and from config/warranty-terms.json (see engine/routing-doc.ts).
import { daysBetween, toCalendarDate, warrantyEndsOn } from './dates';
import { FAULT_CAUSES, findProductTerms, type FaultCause, type TermsConfig } from './terms';
import type { Decision } from './index';

export interface Component {
  type: string;
  brand: string;
  model?: string;
  serialNumber: string;
  /** Warranty start for this component when it differs from the installation date (e.g. a replacement unit). */
  installedOn?: string | null;
}

export interface Installation {
  id: string;
  site?: string;
  installedOn?: string | null;
  /** Overrides the default workmanship period for this installation. */
  workmanshipMonths?: number | null;
  components: Component[];
}

export interface FaultReport {
  serialNumber?: unknown;
  /** Day the fault was reported: "YYYY-MM-DD" or a timestamp (converted in the terms' time zone). */
  reportedOn?: unknown;
  /** Suspected cause from the fault report or the technician; anything else counts as "unknown". */
  faultCause?: unknown;
  /** Evidence ids already attached to the report. */
  evidence?: unknown;
}

export type WarrantyStatus = 'active' | 'expired' | 'unknown';

export interface WarrantyWindow {
  status: WarrantyStatus;
  months: number | null;
  /** Last calendar day covered (inclusive), or null when it cannot be worked out. */
  endsOn: string | null;
}

/** Information (not evidence) the engine needs before it can decide. */
export const MISSING_INFORMATION = ['serial_number', 'installation_record', 'report_date', 'install_date', 'fault_cause', 'warranty_terms'] as const;
export type MissingInformation = (typeof MISSING_INFORMATION)[number];

/** Every reason the engine can give; each has a sentence in locales/*.json under "reason.<code>". */
export const REASON_CODES = [
  'serial_missing',
  'serial_not_registered',
  'report_date_missing',
  'install_date_missing',
  'report_before_install',
  'terms_missing',
  'cause_unknown',
  'cause_product',
  'cause_installation',
  'product_active',
  'product_expired',
  'workmanship_active',
  'workmanship_expired',
  'product_excludes_installation',
] as const;
export type ReasonCode = (typeof REASON_CODES)[number];

export interface Reason {
  code: ReasonCode;
  params?: Record<string, string | number>;
}

export interface RoutingResult {
  decision: Decision;
  reasons: Reason[];
  missingInformation: MissingInformation[];
  /** Evidence ids the chosen claim asks for, in the order the terms list them (empty unless the decision is a claim). */
  requiredEvidence: string[];
  /** Evidence ids still needed for the chosen claim (empty unless the decision is a claim). */
  missingEvidence: string[];
  serialNumber: string | null;
  installationId: string | null;
  component: Component | null;
  faultCause: FaultCause;
  reportedOn: string | null;
  warrantyStart: string | null;
  ageDays: number | null;
  product: WarrantyWindow;
  workmanship: WarrantyWindow;
  termsLabel: string;
}

/** Normalises a serial number the way it is stored: trimmed, upper-case, inner spaces removed. */
export function normaliseSerial(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const s = raw.trim().toUpperCase().replace(/\s+/g, '');
  return s.length > 0 ? s : null;
}

export function normaliseCause(raw: unknown): FaultCause {
  const s = typeof raw === 'string' ? raw.trim().toLowerCase() : '';
  return (FAULT_CAUSES as readonly string[]).includes(s) ? (s as FaultCause) : 'unknown';
}

export function findComponent(installation: Installation | null | undefined, serial: string): Component | null {
  if (!installation || !Array.isArray(installation.components)) return null;
  return installation.components.find((c) => normaliseSerial(c.serialNumber) === serial) ?? null;
}

/**
 * The decision table: fault cause × product warranty × workmanship warranty. Every row of docs/ROUTING.md comes
 * from this function. Overlap rule: when the product warranty is still active but the fault comes from the
 * installation, the installer's workmanship warranty applies (a product warranty excludes improper installation,
 * docs/SOURCES.md S1); if the workmanship period has also ended, nobody's warranty applies.
 */
export function decide(cause: FaultCause, product: WarrantyStatus, workmanship: Exclude<WarrantyStatus, 'unknown'>): {
  decision: Decision;
  missing: MissingInformation[];
} {
  if (cause === 'installation') {
    return { decision: workmanship === 'active' ? 'installer_workmanship' : 'out_of_warranty', missing: [] };
  }
  if (cause === 'product') {
    if (product === 'unknown') return { decision: 'needs_information', missing: ['warranty_terms'] };
    return { decision: product === 'active' ? 'manufacturer_claim' : 'out_of_warranty', missing: [] };
  }
  // Cause unknown: the answer depends on the cause unless both warranties have certainly ended.
  if (product === 'expired' && workmanship === 'expired') return { decision: 'out_of_warranty', missing: [] };
  const missing: MissingInformation[] = ['fault_cause'];
  if (product === 'unknown') missing.push('warranty_terms');
  return { decision: 'needs_information', missing };
}

function evidenceIds(raw: unknown): Set<string> {
  return new Set(Array.isArray(raw) ? raw.filter((e): e is string => typeof e === 'string').map((e) => e.trim()) : []);
}

const NO_WINDOW: WarrantyWindow = { status: 'unknown', months: null, endsOn: null };

function window(start: string, months: number, on: string): WarrantyWindow {
  const endsOn = warrantyEndsOn(start, months);
  return { status: on <= endsOn ? 'active' : 'expired', months, endsOn };
}

/** Routes one fault report. `installation` is the register entry found for the report's serial number, or null. */
export function routeClaim(report: FaultReport, installation: Installation | null | undefined, config: TermsConfig): RoutingResult {
  const serial = normaliseSerial(report?.serialNumber);
  const faultCause = normaliseCause(report?.faultCause);
  const base: RoutingResult = {
    decision: 'needs_information',
    reasons: [],
    missingInformation: [],
    requiredEvidence: [],
    missingEvidence: [],
    serialNumber: serial,
    installationId: null,
    component: null,
    faultCause,
    reportedOn: toCalendarDate(report?.reportedOn, config.timeZone),
    warrantyStart: null,
    ageDays: null,
    product: NO_WINDOW,
    workmanship: NO_WINDOW,
    termsLabel: config.label,
  };
  const needs = (code: ReasonCode, missing: MissingInformation[], params?: Reason['params']): RoutingResult => ({
    ...base,
    reasons: [{ code, ...(params ? { params } : {}) }],
    missingInformation: missing,
  });

  if (!serial) return needs('serial_missing', ['serial_number']);
  const component = findComponent(installation, serial);
  if (!installation || !component) return needs('serial_not_registered', ['installation_record'], { serial });
  base.installationId = installation.id;
  base.component = component;
  if (!base.reportedOn) return needs('report_date_missing', ['report_date']);
  base.warrantyStart = toCalendarDate(component.installedOn ?? installation.installedOn, config.timeZone);
  if (!base.warrantyStart) return needs('install_date_missing', ['install_date']);
  const reportedOn = base.reportedOn;
  const start = base.warrantyStart;
  if (reportedOn < start) return needs('report_before_install', ['install_date', 'report_date'], { reportedOn, installedOn: start });
  base.ageDays = daysBetween(start, reportedOn);

  const terms = findProductTerms(config, component.type, component.brand);
  const workmanshipMonths = typeof installation.workmanshipMonths === 'number' ? installation.workmanshipMonths : config.workmanship.months;
  base.product = terms ? window(start, terms.productMonths, reportedOn) : NO_WINDOW;
  base.workmanship = window(start, workmanshipMonths, reportedOn);
  const workmanshipStatus = base.workmanship.status as Exclude<WarrantyStatus, 'unknown'>;

  const { decision, missing } = decide(faultCause, base.product.status, workmanshipStatus);
  const reasons: Reason[] = [{ code: `cause_${faultCause}` }];
  if (terms) reasons.push({ code: `product_${base.product.status as 'active' | 'expired'}`, params: { endsOn: base.product.endsOn ?? '', months: terms.productMonths } });
  else reasons.push({ code: 'terms_missing', params: { componentType: component.type, brand: component.brand } });
  reasons.push({ code: `workmanship_${workmanshipStatus}`, params: { endsOn: base.workmanship.endsOn ?? '', months: workmanshipMonths } });
  if (faultCause === 'installation' && base.product.status === 'active') reasons.push({ code: 'product_excludes_installation' });

  const provided = evidenceIds(report?.evidence);
  const required = decision === 'manufacturer_claim' ? terms?.evidence ?? [] : decision === 'installer_workmanship' ? config.workmanship.evidence : [];
  return {
    ...base,
    decision,
    reasons,
    missingInformation: missing,
    requiredEvidence: [...required],
    missingEvidence: required.filter((id) => !provided.has(id)),
  };
}
