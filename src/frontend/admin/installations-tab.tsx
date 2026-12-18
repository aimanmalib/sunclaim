// Admin page, "Installations" tab: the register table and the form to register or edit an installation.
import React, { useState } from 'react';
import {
  Button, ButtonGroup, DatePicker, DynamicTable, Heading, HelperMessage, Inline, Label, List, ListItem, LoadingButton,
  Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle, ModalTransition, Select, Stack, Text, Textfield,
} from '@forge/react';
import type { Installation } from '../../../engine/route';
import type { TermsConfig } from '../../../engine/terms';
import { format, type Messages } from '../../i18n';
import { componentLabel, months, NoticeMessage, ProblemList, typeOptions, valueOf, type Notice } from './shared';
import {
  addComponent, blankInstallation, componentSummary, dropComponent, setComponent, toInput, type InstallationInput,
} from './installation-draft';

interface Props {
  t: Messages;
  terms: TermsConfig;
  installations: Installation[];
  busy: boolean;
  /** Returns problem sentences (empty when saved), or null when Jira did not answer. */
  onSave: (input: InstallationInput, id: string | null) => Promise<string[] | null>;
  onRemove: (id: string) => Promise<boolean>;
}

export function InstallationsTab({ t, terms, installations, busy, onSave, onRemove }: Props) {
  const firstType = terms.componentTypes[0] ?? '';
  const [form, setForm] = useState<InstallationInput>(blankInstallation(firstType));
  const [editing, setEditing] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [removing, setRemoving] = useState<Installation | null>(null);
  const options = typeOptions(t, terms.componentTypes);
  const typeLabel = (type: string) => componentLabel(t, type);

  const reset = () => { setForm(blankInstallation(firstType)); setEditing(null); setProblems([]); };

  const save = async () => {
    const result = await onSave(form, editing);
    if (result === null) return setNotice({ kind: 'error', text: t['admin.save_error'] });
    setProblems(result);
    if (result.length === 0) { reset(); setNotice({ kind: 'success', text: t['admin.inst.saved'] }); }
  };

  const remove = async () => {
    const target = removing;
    setRemoving(null);
    if (!target) return;
    if (await onRemove(target.id)) {
      if (editing === target.id) reset();
      setNotice({ kind: 'success', text: t['admin.inst.removed'] });
    } else setNotice({ kind: 'error', text: t['admin.save_error'] });
  };

  const head = { cells: [
    { key: 'site', content: t['admin.inst.col_site'] },
    { key: 'installed', content: t['admin.inst.col_installed'] },
    { key: 'components', content: t['admin.inst.col_components'] },
    { key: 'workmanship', content: t['admin.inst.col_workmanship'] },
    { key: 'actions', content: t['admin.terms.col_actions'] },
  ] };
  const rows = installations.map((inst) => ({
    key: inst.id,
    cells: [
      { key: 'site', content: inst.site ?? '' },
      { key: 'installed', content: inst.installedOn ?? '' },
      { key: 'components', content: (
        <List type="unordered">
          {inst.components.map((c) => <ListItem key={c.serialNumber}>{componentSummary(c, typeLabel)}</ListItem>)}
        </List>
      ) },
      { key: 'workmanship', content: typeof inst.workmanshipMonths === 'number'
        ? months(t, inst.workmanshipMonths)
        : format(t['admin.inst.workmanship_default'], { months: terms.workmanship.months }) },
      { key: 'actions', content: (
        <ButtonGroup>
          <Button appearance="subtle" onClick={() => { setForm(toInput(inst)); setEditing(inst.id); setProblems([]); setNotice(null); }}>{t['admin.edit']}</Button>
          <Button appearance="subtle" onClick={() => setRemoving(inst)}>{t['admin.remove']}</Button>
        </ButtonGroup>
      ) },
    ],
  }));

  return (
    <Stack space="space.300">
      <DynamicTable caption={t['admin.tab_installations']} head={head} rows={rows} rowsPerPage={20}
        emptyView={<Text>{t['admin.inst.empty']}</Text>} />

      <Stack space="space.100">
        <Heading size="small">{editing ? t['admin.inst.edit_heading'] : t['admin.inst.add_heading']}</Heading>
        <Label labelFor="inst-site">{t['admin.inst.field_site']}</Label>
        <Textfield id="inst-site" name="inst-site" value={form.site} onChange={(e: unknown) => setForm({ ...form, site: valueOf(e) })} />
        <Label labelFor="inst-date">{t['admin.inst.field_installed']}</Label>
        <DatePicker id="inst-date" name="inst-date" value={form.installedOn || undefined}
          onChange={(v: string) => setForm({ ...form, installedOn: v ?? '' })} />
        <Label labelFor="inst-wm">{t['admin.inst.field_workmanship']}</Label>
        <Textfield id="inst-wm" name="inst-wm" type="number" value={form.workmanshipMonths}
          onChange={(e: unknown) => setForm({ ...form, workmanshipMonths: valueOf(e) })} />
        <HelperMessage>{format(t['admin.inst.field_workmanship_help'], { months: terms.workmanship.months })}</HelperMessage>
      </Stack>

      {form.components.map((c, i) => {
        const row = i + 1;
        const id = (f: string) => `c${row}-${f}`;
        return (
          <Stack key={`component-${row}`} space="space.100">
            <Heading size="xsmall">{format(t['admin.inst.component_heading'], { row })}</Heading>
            <Label labelFor={id('type')}>{t['admin.inst.field_type']}</Label>
            <Select inputId={id('type')} options={options} value={options.find((o) => o.value === c.type)}
              onChange={(o: { value?: string } | null) => setForm(setComponent(form, i, { type: o?.value ?? c.type }))} />
            <Label labelFor={id('brand')}>{t['admin.inst.field_brand']}</Label>
            <Textfield id={id('brand')} name={id('brand')} value={c.brand} onChange={(e: unknown) => setForm(setComponent(form, i, { brand: valueOf(e) }))} />
            <Label labelFor={id('model')}>{t['admin.inst.field_model']}</Label>
            <Textfield id={id('model')} name={id('model')} value={c.model} onChange={(e: unknown) => setForm(setComponent(form, i, { model: valueOf(e) }))} />
            <Label labelFor={id('serial')}>{t['admin.inst.field_serial']}</Label>
            <Textfield id={id('serial')} name={id('serial')} isMonospaced value={c.serialNumber}
              onChange={(e: unknown) => setForm(setComponent(form, i, { serialNumber: valueOf(e) }))} />
            {form.components.length > 1 ? (
              <Inline>
                <Button appearance="subtle" onClick={() => setForm(dropComponent(form, i))}>{format(t['admin.inst.remove_component'], { row })}</Button>
              </Inline>
            ) : null}
          </Stack>
        );
      })}

      <Stack space="space.100">
        <Inline>
          <Button onClick={() => setForm(addComponent(form, firstType))}>{t['admin.inst.add_component']}</Button>
        </Inline>
        <ProblemList title={t['admin.inst.rejected']} items={problems} />
        <NoticeMessage notice={notice} />
        <Inline space="space.100">
          <LoadingButton appearance="primary" isLoading={busy} onClick={save}>{editing ? t['admin.inst.save_edit'] : t['admin.inst.save_new']}</LoadingButton>
          {editing ? <Button appearance="subtle" onClick={reset}>{t['admin.cancel']}</Button> : null}
        </Inline>
      </Stack>

      <ModalTransition>
        {removing ? (
          <Modal onClose={() => setRemoving(null)}>
            <ModalHeader><ModalTitle>{t['admin.inst.remove_title']}</ModalTitle></ModalHeader>
            <ModalBody>
              <Text>{format(t['admin.inst.remove_body'], { site: removing.site ?? '', count: removing.components.length })}</Text>
            </ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={() => setRemoving(null)}>{t['admin.cancel']}</Button>
              <Button appearance="danger" onClick={remove}>{t['admin.remove']}</Button>
            </ModalFooter>
          </Modal>
        ) : null}
      </ModalTransition>
    </Stack>
  );
}
