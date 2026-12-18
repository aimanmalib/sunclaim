// Admin page, "Warranty terms" tab: workmanship period, the product terms table and the row editor.
// Edits stay in a draft until "Save terms"; the server validates the whole draft again.
import React, { useState } from 'react';
import {
  Button, ButtonGroup, Checkbox, DynamicTable, Heading, Inline, Label, LoadingButton, Modal, ModalBody, ModalFooter,
  ModalHeader, ModalTitle, ModalTransition, SectionMessage, Select, Stack, Text, Textfield,
} from '@forge/react';
import type { TermsConfig } from '../../../engine/terms';
import type { TermsSource } from '../../storage';
import type { Messages } from '../../i18n';
import { checkedOf, componentLabel, evidenceLabel, months, msg, NoticeMessage, ProblemList, typeOptions, valueOf, type Notice } from './shared';
import { checkRow, emptyRow, putRow, removeRow, rowInput, setWorkmanship, toggle, type TermRowInput } from './terms-draft';

interface Props {
  t: Messages;
  saved: TermsConfig;
  source: TermsSource;
  busy: boolean;
  /** Returns the server's problems (empty when saved). */
  onSave: (terms: TermsConfig) => Promise<string[] | null>;
  onRestore: () => Promise<boolean>;
}

function EvidenceBoxes({ t, all, chosen, name, onChange }: { t: Messages; all: string[]; chosen: string[]; name: string; onChange: (v: string[]) => void }) {
  return (
    <Stack space="space.050">
      {all.map((id) => (
        <Checkbox key={id} name={name} value={id} label={evidenceLabel(t, id)} isChecked={chosen.includes(id)}
          onChange={(e: unknown) => onChange(toggle(chosen, id, checkedOf(e)))} />
      ))}
    </Stack>
  );
}

export function TermsTab({ t, saved, source, busy, onSave, onRestore }: Props) {
  const [draft, setDraft] = useState<TermsConfig>(saved);
  const [wMonths, setWMonths] = useState(String(saved.workmanship.months));
  const [wEvidence, setWEvidence] = useState<string[]>(saved.workmanship.evidence);
  const [row, setRow] = useState<TermRowInput>(emptyRow(saved));
  const [editing, setEditing] = useState<number | null>(null);
  const [rowProblems, setRowProblems] = useState<string[]>([]);
  const [serverProblems, setServerProblems] = useState<string[]>([]);
  const [notice, setNotice] = useState<Notice>(null);
  const [dirty, setDirty] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);

  const change = (next: TermsConfig) => { setDraft(next); setDirty(true); setNotice(null); };
  const resetRow = () => { setRow(emptyRow(draft)); setEditing(null); setRowProblems([]); };

  const submitRow = () => {
    const r = checkRow(draft, row, editing);
    if (!r.ok) return setRowProblems(r.problems.map((p) => msg(t, `admin.terms.${p}`)));
    change(putRow(draft, r.row, editing));
    setRow(emptyRow(draft));
    setEditing(null);
    setRowProblems([]);
  };

  const save = async () => {
    const next = setWorkmanship(draft, wMonths, wEvidence);
    if (!next) return setServerProblems([t['admin.terms.row_months_invalid']]);
    const problems = await onSave(next);
    if (problems === null) return setNotice({ kind: 'error', text: t['admin.save_error'] });
    setServerProblems(problems);
    if (problems.length === 0) { setDraft(next); setDirty(false); setNotice({ kind: 'success', text: t['admin.terms.saved'] }); }
  };

  const restore = async () => {
    setConfirmRestore(false);
    if (await onRestore()) { setDirty(false); setNotice({ kind: 'success', text: t['admin.terms.restored'] }); }
    else setNotice({ kind: 'error', text: t['admin.save_error'] });
  };

  const head = { cells: [
    { key: 'component', content: t['admin.terms.col_component'] },
    { key: 'brand', content: t['admin.terms.col_brand'] },
    { key: 'period', content: t['admin.terms.col_period'] },
    { key: 'evidence', content: t['admin.terms.col_evidence'] },
    { key: 'actions', content: t['admin.terms.col_actions'] },
  ] };
  const rows = draft.terms.map((term, i) => ({
    key: `${term.componentType}|${term.brand}`,
    cells: [
      { key: 'component', content: componentLabel(t, term.componentType) },
      { key: 'brand', content: term.brand },
      { key: 'period', content: months(t, term.productMonths) },
      { key: 'evidence', content: term.evidence.map((id) => evidenceLabel(t, id)).join(', ') },
      { key: 'actions', content: (
        <ButtonGroup>
          <Button appearance="subtle" onClick={() => { setRow(rowInput(term)); setEditing(i); setRowProblems([]); }}>{t['admin.edit']}</Button>
          <Button appearance="subtle" onClick={() => { change(removeRow(draft, i)); if (editing === i) resetRow(); }}>{t['admin.remove']}</Button>
        </ButtonGroup>
      ) },
    ],
  }));
  const options = typeOptions(t, draft.componentTypes);

  return (
    <Stack space="space.300">
      {source === 'default' ? (
        <SectionMessage appearance="information" title={t['admin.terms.sample_title']}>
          <Text>{t['admin.terms.sample_body']}</Text>
        </SectionMessage>
      ) : (
        <SectionMessage appearance="success" title={t['admin.terms.saved_title']}>
          <Text>{t['admin.terms.saved_body']}</Text>
        </SectionMessage>
      )}

      <Stack space="space.100">
        <Heading size="small">{t['admin.terms.workmanship_heading']}</Heading>
        <Label labelFor="w-months">{t['admin.terms.workmanship_months']}</Label>
        <Textfield id="w-months" name="w-months" type="number" value={wMonths}
          onChange={(e: unknown) => { setWMonths(valueOf(e)); setDirty(true); }} />
        <Text>{t['admin.terms.workmanship_evidence']}</Text>
        <EvidenceBoxes t={t} all={draft.evidence} chosen={wEvidence} name="w-evidence" onChange={(v) => { setWEvidence(v); setDirty(true); }} />
      </Stack>

      <Stack space="space.100">
        <Heading size="small">{t['admin.terms.product_heading']}</Heading>
        <DynamicTable caption={t['admin.terms.product_heading']} head={head} rows={rows} emptyView={<Text>{t['admin.terms.empty']}</Text>} />
      </Stack>

      <Stack space="space.100">
        <Heading size="small">{editing === null ? t['admin.terms.add_heading'] : t['admin.terms.edit_heading']}</Heading>
        <Label labelFor="row-type">{t['admin.terms.field_component']}</Label>
        <Select inputId="row-type" options={options} value={options.find((o) => o.value === row.componentType)}
          onChange={(o: { value?: string } | null) => setRow({ ...row, componentType: o?.value ?? row.componentType })} />
        <Label labelFor="row-brand">{t['admin.terms.field_brand']}</Label>
        <Textfield id="row-brand" name="row-brand" value={row.brand} onChange={(e: unknown) => setRow({ ...row, brand: valueOf(e) })} />
        <Label labelFor="row-months">{t['admin.terms.field_months']}</Label>
        <Textfield id="row-months" name="row-months" type="number" value={row.months} onChange={(e: unknown) => setRow({ ...row, months: valueOf(e) })} />
        <Text>{t['admin.terms.field_evidence']}</Text>
        <EvidenceBoxes t={t} all={draft.evidence} chosen={row.evidence} name="row-evidence" onChange={(v) => setRow({ ...row, evidence: v })} />
        <ProblemList title={t['admin.terms.rejected']} items={rowProblems} />
        <ButtonGroup>
          <Button onClick={submitRow}>{editing === null ? t['admin.terms.add_row'] : t['admin.terms.update_row']}</Button>
          {editing !== null ? <Button appearance="subtle" onClick={resetRow}>{t['admin.cancel']}</Button> : null}
        </ButtonGroup>
      </Stack>

      <Stack space="space.100">
        {dirty ? <Text>{t['admin.terms.unsaved']}</Text> : null}
        <ProblemList title={t['admin.terms.rejected']} items={serverProblems} />
        <NoticeMessage notice={notice} />
        <Inline space="space.100">
          <LoadingButton appearance="primary" isLoading={busy} onClick={save}>{t['admin.terms.save']}</LoadingButton>
          {source === 'admin' ? <Button appearance="subtle" onClick={() => setConfirmRestore(true)}>{t['admin.terms.restore']}</Button> : null}
        </Inline>
      </Stack>

      <ModalTransition>
        {confirmRestore ? (
          <Modal onClose={() => setConfirmRestore(false)}>
            <ModalHeader><ModalTitle>{t['admin.terms.restore_title']}</ModalTitle></ModalHeader>
            <ModalBody><Text>{t['admin.terms.restore_body']}</Text></ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={() => setConfirmRestore(false)}>{t['admin.cancel']}</Button>
              <Button appearance="danger" onClick={restore}>{t['admin.terms.restore']}</Button>
            </ModalFooter>
          </Modal>
        ) : null}
      </ModalTransition>
    </Stack>
  );
}
