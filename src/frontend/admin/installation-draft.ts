// Form state for registering or editing an installation on the admin page, kept pure so it is unit-tested.
// Validation is the engine's checkInstallation, run by the server on save.
import type { Component, Installation } from '../../../engine/route';

export interface ComponentInput {
  type: string;
  brand: string;
  model: string;
  serialNumber: string;
  /** Kept as stored: the form does not edit a replacement date, but saving must not drop it. */
  installedOn?: string | null;
}

export interface InstallationInput {
  site: string;
  installedOn: string;
  workmanshipMonths: string;
  components: ComponentInput[];
}

export const blankComponent = (type: string): ComponentInput => ({ type, brand: '', model: '', serialNumber: '' });

export const blankInstallation = (firstType: string): InstallationInput => ({
  site: '',
  installedOn: '',
  workmanshipMonths: '',
  components: [blankComponent(firstType)],
});

export function toInput(inst: Installation): InstallationInput {
  return {
    site: inst.site ?? '',
    installedOn: inst.installedOn ?? '',
    workmanshipMonths: typeof inst.workmanshipMonths === 'number' ? String(inst.workmanshipMonths) : '',
    components: inst.components.map((c: Component) => ({
      type: c.type,
      brand: c.brand,
      model: c.model ?? '',
      serialNumber: c.serialNumber,
      ...(c.installedOn ? { installedOn: c.installedOn } : {}),
    })),
  };
}

export function setComponent(input: InstallationInput, index: number, patch: Partial<ComponentInput>): InstallationInput {
  return { ...input, components: input.components.map((c, i) => (i === index ? { ...c, ...patch } : c)) };
}

export function addComponent(input: InstallationInput, type: string): InstallationInput {
  return { ...input, components: [...input.components, blankComponent(type)] };
}

/** Removes a component row; the last row stays so the form always has one. */
export function dropComponent(input: InstallationInput, index: number): InstallationInput {
  if (input.components.length <= 1) return input;
  return { ...input, components: input.components.filter((_, i) => i !== index) };
}

/** One line per component for the register table, e.g. "Inverter, Quillox, QX-1001". */
export function componentSummary(c: Component, typeLabel: (type: string) => string): string {
  return [typeLabel(c.type), c.brand, c.model, c.serialNumber].filter((v) => v && v.trim()).join(', ');
}
