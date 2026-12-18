// Installation register: validation of an installation typed on the admin page (or loaded as a sample), before it
// is stored. Pure; problems are codes so the admin page can show them in English or Malay (locales "admin.problem.*").
import { toCalendarDate } from './dates';
import { normaliseSerial, type Component, type Installation } from './route';
import type { TermsConfig } from './terms';

export const INSTALLATION_PROBLEMS = [
  'site_missing',
  'install_date_invalid',
  'workmanship_months_invalid',
  'components_missing',
  'component_type_unknown',
  'component_brand_missing',
  'component_serial_missing',
  'component_serial_repeated',
  'component_date_invalid',
  'component_before_install',
  'serial_taken',
  'installation_missing',
] as const;
export type InstallationProblemCode = (typeof INSTALLATION_PROBLEMS)[number];

export interface InstallationProblem {
  code: InstallationProblemCode;
  /** 1-based component row on the form, when the problem belongs to one component. */
  row?: number;
  serial?: string;
}

export type InstallationCheck = { ok: true; installation: Installation } | { ok: false; problems: InstallationProblem[] };

const MAX_MONTHS = 600;
const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

/**
 * Checks one installation. `id` is assigned by the caller (storage); `takenSerials` maps serials already registered
 * to the id of the installation that holds them, so the same serial cannot belong to two installations.
 */
export function checkInstallation(
  raw: unknown,
  config: Pick<TermsConfig, 'componentTypes' | 'timeZone'>,
  id: string,
  takenSerials: ReadonlyMap<string, string> = new Map(),
): InstallationCheck {
  const o = (raw ?? {}) as Record<string, unknown>;
  const problems: InstallationProblem[] = [];
  const site = text(o.site);
  if (!site) problems.push({ code: 'site_missing' });
  const installedOn = toCalendarDate(o.installedOn, config.timeZone);
  if (!installedOn) problems.push({ code: 'install_date_invalid' });

  let workmanshipMonths: number | null = null;
  const wm = o.workmanshipMonths;
  if (wm !== undefined && wm !== null && wm !== '') {
    const n = typeof wm === 'string' ? Number(wm.trim()) : wm;
    if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > MAX_MONTHS) problems.push({ code: 'workmanship_months_invalid' });
    else workmanshipMonths = n;
  }

  const rawComponents = Array.isArray(o.components) ? o.components : [];
  if (rawComponents.length === 0) problems.push({ code: 'components_missing' });
  const components: Component[] = [];
  const seen = new Set<string>();
  rawComponents.forEach((c, i) => {
    const e = (c ?? {}) as Record<string, unknown>;
    const row = i + 1;
    const type = text(e.type);
    const brand = text(e.brand);
    const serialNumber = normaliseSerial(e.serialNumber);
    if (!config.componentTypes.includes(type)) problems.push({ code: 'component_type_unknown', row });
    if (!brand) problems.push({ code: 'component_brand_missing', row });
    if (!serialNumber) problems.push({ code: 'component_serial_missing', row });
    else if (seen.has(serialNumber)) problems.push({ code: 'component_serial_repeated', row, serial: serialNumber });
    else {
      seen.add(serialNumber);
      const holder = takenSerials.get(serialNumber);
      if (holder !== undefined && holder !== id) problems.push({ code: 'serial_taken', row, serial: serialNumber });
    }
    let own: string | null = null;
    if (text(e.installedOn)) {
      own = toCalendarDate(e.installedOn, config.timeZone);
      if (!own) problems.push({ code: 'component_date_invalid', row });
      else if (installedOn && own < installedOn) problems.push({ code: 'component_before_install', row });
    }
    const model = text(e.model);
    components.push({ type, brand, ...(model ? { model } : {}), serialNumber: serialNumber ?? '', ...(own ? { installedOn: own } : {}) });
  });

  if (problems.length > 0) return { ok: false, problems };
  return { ok: true, installation: { id, site, installedOn, workmanshipMonths, components } };
}
