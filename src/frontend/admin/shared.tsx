// Helpers shared by the admin page tabs: message lookup by dynamic key, problem lists, select options.
import React from 'react';
import { List, ListItem, SectionMessage, Text } from '@forge/react';
import { format, type Messages } from '../../i18n';
import type { InstallationProblem } from '../../../engine/installation';

/** Looks up a key built at run time ("component.panel"); an unknown key shows the raw id so the gap is visible. */
export function msg(t: Messages, key: string, fallback = key): string {
  return (t as Record<string, string>)[key] ?? fallback;
}

export const componentLabel = (t: Messages, type: string) => msg(t, `component.${type}`, type);
export const evidenceLabel = (t: Messages, id: string) => msg(t, `evidence.${id}`, id);
export const months = (t: Messages, n: number) => format(t['admin.months'], { months: n });

export interface Option {
  label: string;
  value: string;
}
export const typeOptions = (t: Messages, types: string[]): Option[] => types.map((v) => ({ label: componentLabel(t, v), value: v }));

/** UI Kit text inputs pass a change event; this reads its value without trusting its shape. */
export const valueOf = (e: unknown): string => String((e as { target?: { value?: unknown } })?.target?.value ?? '');
export const checkedOf = (e: unknown): boolean => Boolean((e as { target?: { checked?: unknown } })?.target?.checked);

export type Notice = { kind: 'success' | 'error'; text: string } | null;

export function NoticeMessage({ notice }: { notice: Notice }) {
  if (!notice) return null;
  return (
    <SectionMessage appearance={notice.kind === 'success' ? 'success' : 'error'}>
      <Text>{notice.text}</Text>
    </SectionMessage>
  );
}

export function ProblemList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <SectionMessage appearance="error" title={title}>
      <List type="unordered">
        {items.map((p) => (
          <ListItem key={p}>{p}</ListItem>
        ))}
      </List>
    </SectionMessage>
  );
}

export const problemText = (t: Messages, p: InstallationProblem): string =>
  format(msg(t, `admin.problem.${p.code}`, p.code), { ...(p.row ? { row: p.row } : {}), ...(p.serial ? { serial: p.serial } : {}) });
