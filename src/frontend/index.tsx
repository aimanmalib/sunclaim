import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Button, Checkbox, Frame, Heading, Inline, Label, List, ListItem, Lozenge, Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle,
  ModalTransition, SectionMessage, Select, Stack, Strong, Text, TextArea, Textfield, useProductContext,
} from '@forge/react';
import { events, invoke } from '@forge/bridge';
import { format, messagesFor } from '../i18n';
import type { ClaimPack } from '../../engine/claim-pack';
import type { PanelResult, PanelView } from '../panel';
import { FROM_REPORT, panelModel } from './panel/model';
import { checkedOf, valueOf } from './admin/shared';
import { COPY_READY_EVENT, COPY_TEXT_EVENT, copyPayload } from './panel/copy-text';

type DraftResult = { ok: true; draft: ClaimPack } | { ok: false };

const App = () => {
  const context = useProductContext();
  const t = messagesFor(context?.locale);
  const table = t as Record<string, string>;
  const [result, setResult] = useState<PanelResult | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [draft, setDraft] = useState<ClaimPack | null>(null);
  const [draftFailed, setDraftFailed] = useState(false);
  // The draft as the person edits it: the Copy frame copies this, not the text Sunclaim first suggested.
  const [edited, setEdited] = useState<{ subject: string; body: string }>({ subject: '', body: '' });

  useEffect(() => {
    invoke<PanelResult>('getPanel').then((r) => setResult(r as PanelResult)).catch(() => setFailed(true));
  }, []);

  // Keep the Copy frame in step with the dialog: send on every edit, and again when the frame says it is ready.
  useEffect(() => {
    if (!draft) return undefined;
    const payload = copyPayload(table, edited.subject, edited.body);
    void events.emit(COPY_TEXT_EVENT, payload).catch(() => undefined);
    const ready = events.on(COPY_READY_EVENT, () => events.emit(COPY_TEXT_EVENT, payload));
    return () => { void ready.then((sub) => sub.unsubscribe()).catch(() => undefined); };
  }, [draft, edited, table]);

  if (failed) return <Text>{t['panel.error']}</Text>;
  if (!result) return <Text>{t['panel.loading']}</Text>;
  if (!result.ok) return <SectionMessage appearance="warning"><Text>{t['panel.unreadable']}</Text></SectionMessage>;
  const view: PanelView = result.view;
  const m = panelModel(view, table);

  const save = (cause: string | null, evidence: string[]) => {
    setSaving(true);
    setSaveFailed(false);
    invoke<PanelResult>('saveAnswers', { cause, evidence })
      .then((r) => setResult(r as PanelResult))
      .catch(() => setSaveFailed(true))
      .finally(() => setSaving(false));
  };
  const toggleEvidence = (id: string, on: boolean) => {
    const set = new Set(view.answers.evidence);
    if (on) set.add(id);
    else set.delete(id);
    save(view.answers.cause, [...set]);
  };
  const openDraft = () => {
    setDraftFailed(false);
    invoke<DraftResult>('getDraft', { locale: context?.locale ?? null })
      .then((r) => {
        if (!(r as DraftResult).ok) return setDraftFailed(true);
        const d = (r as { draft: ClaimPack }).draft;
        setEdited({ subject: d.subject, body: d.body });
        setDraft(d);
      })
      .catch(() => setDraftFailed(true));
  };

  return (
    <Stack space="space.200">
      <Stack space="space.100">
        <Inline><Lozenge appearance={m.appearance} isBold>{m.decisionLabel}</Lozenge></Inline>
        <Heading size="small">{m.headline}</Heading>
      </Stack>

      {m.facts.length > 0 && (
        <Stack space="space.050">
          {m.facts.map((f) => (
            <Text key={f.label}><Strong>{f.label}</Strong> {f.value}</Text>
          ))}
        </Stack>
      )}

      {m.stillNeeded.length > 0 && (
        <SectionMessage appearance="warning" title={t['panel.still_needed']}>
          <List type="unordered">{m.stillNeeded.map((s) => <ListItem key={s}>{s}</ListItem>)}</List>
          {m.hints.map((h) => <Text key={h}>{h}</Text>)}
        </SectionMessage>
      )}

      <Stack space="space.050">
        <Heading size="xsmall">{t['panel.why']}</Heading>
        <List type="unordered">{m.reasons.map((s) => <ListItem key={s}>{s}</ListItem>)}</List>
      </Stack>

      {m.evidence.length > 0 && (
        <Stack space="space.050">
          <Heading size="xsmall">{t['panel.evidence']}</Heading>
          {m.evidenceCount && <Text>{m.evidenceCount}</Text>}
          {m.evidence.map((e) => (
            <Checkbox key={e.id} name={`evidence-${e.id}`} label={e.label} isChecked={e.attached} isDisabled={saving}
              onChange={(ev: unknown) => toggleEvidence(e.id, checkedOf(ev))} />
          ))}
        </Stack>
      )}

      <Stack space="space.050">
        <Label labelFor="sunclaim-cause">{t['panel.cause']}</Label>
        <Select inputId="sunclaim-cause" options={m.causeOptions} isDisabled={saving}
          value={m.causeOptions.find((o) => o.value === m.causeValue)}
          onChange={(o: { value?: string } | null) => save(o?.value && o.value !== FROM_REPORT ? o.value : null, view.answers.evidence)} />
        {saving && <Text>{t['panel.saving']}</Text>}
        {saveFailed && <SectionMessage appearance="error"><Text>{t['panel.save_error']}</Text></SectionMessage>}
      </Stack>

      <Stack space="space.100">
        <Inline><Button appearance="primary" onClick={openDraft} isDisabled={saving}>{m.draftLabel}</Button></Inline>
        {draftFailed && <SectionMessage appearance="error"><Text>{t['panel.draft_error']}</Text></SectionMessage>}
        <Text>{t['panel.human_sends']}</Text>
        <Text>{m.terms}</Text>
        {view.termsSource === 'default' && <Text>{t['terms.sample_label']}</Text>}
      </Stack>

      <ModalTransition>
        {draft && (
          <Modal onClose={() => setDraft(null)} width="large">
            <ModalHeader><ModalTitle>{format(t['panel.draft_title'], { subject: draft.subject })}</ModalTitle></ModalHeader>
            <ModalBody>
              <Stack space="space.100">
                <Label labelFor="sunclaim-draft-subject">{t['panel.draft_subject']}</Label>
                <Textfield id="sunclaim-draft-subject" defaultValue={draft.subject}
                  onChange={(e: unknown) => setEdited((x) => ({ ...x, subject: valueOf(e) }))} />
                <Label labelFor="sunclaim-draft-body">{t['panel.draft_body']}</Label>
                <TextArea id="sunclaim-draft-body" defaultValue={draft.body} minimumRows={14} resize="vertical"
                  onChange={(e: unknown) => setEdited((x) => ({ ...x, body: valueOf(e) }))} />
                <Text>{t['panel.human_sends']}</Text>
                <Frame resource="copy-frame" />
              </Stack>
            </ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={() => setDraft(null)}>{t['panel.draft_close']}</Button>
            </ModalFooter>
          </Modal>
        )}
      </ModalTransition>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
