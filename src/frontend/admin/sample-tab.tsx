// Admin page, "Sample data" tab: load the fictional installations and fault reports into a chosen project with one
// click, and remove exactly those again after one confirmation that lists what goes.
import React, { useState } from 'react';
import {
  Button, HelperMessage, Inline, Label, Link, List, ListItem, LoadingButton, Modal, ModalBody, ModalFooter, ModalHeader, ModalTitle,
  ModalTransition, SectionMessage, Select, Stack, Text,
} from '@forge/react';
import { format, type Messages } from '../../i18n';
import type { SampleResult, SampleState } from '../../sample';
import { NoticeMessage, type Notice } from './shared';
import {
  introText, keptText, loadedText, removalLines, removedText, restoreText, sampleErrorText, defaultProjectKey,
} from './sample-text';

/** The sample resolvers the tab calls. */
export type SampleCall = 'loadSample' | 'removeSample' | 'restoreSample';

interface Props {
  t: Messages;
  state: SampleState;
  busy: boolean;
  /** The admin's Jira language; the sample reports are created in it when the sample has that language. */
  locale?: string;
  /** The admin's Jira time zone; the "loaded on" date is shown in it. */
  timeZone?: string;
  /** Calls a sample resolver; null when Jira did not answer. */
  onCall: (name: SampleCall, payload: Record<string, unknown>) => Promise<SampleResult | null>;
}

export function SampleTab({ t, state, busy, locale, timeZone, onCall }: Props) {
  const options = state.projects.map((p) => ({ label: `${p.name} (${p.key})`, value: p.key }));
  const [project, setProject] = useState<string | null>(defaultProjectKey(state.projects));
  const [notice, setNotice] = useState<Notice>(null);
  const [extra, setExtra] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const loaded = state.loaded;
  const restoreNotice = loaded ? restoreText(t, loaded) : null;

  const failed = (r: SampleResult | null) => {
    if (r === null) setNotice({ kind: 'error', text: t['admin.save_error'] });
    else if (!r.ok) setNotice({ kind: 'error', text: sampleErrorText(t, r.error, r.serials) });
  };

  const load = async () => {
    setExtra(null);
    const r = await onCall('loadSample', { projectKey: project, locale: locale ?? null });
    if (r?.ok) setNotice({ kind: 'success', text: t['admin.sample.loaded'] });
    else failed(r);
  };

  const restore = async () => {
    setExtra(null);
    const r = await onCall('restoreSample', {});
    if (r?.ok) setNotice({ kind: 'success', text: t['admin.sample.restored'] });
    else failed(r);
  };

  const remove = async () => {
    setConfirming(false);
    const r = await onCall('removeSample', {});
    if (r?.ok && r.removed) {
      setNotice({ kind: 'success', text: removedText(t, r.removed) });
      setExtra(keptText(t, r.removed));
    } else failed(r);
  };

  return (
    <Stack space="space.200">
      <SectionMessage appearance="information">
        <Text>{t['admin.sample.notice']}</Text>
      </SectionMessage>
      <Text>{introText(t, state)}</Text>
      <NoticeMessage notice={notice} />
      {extra ? <SectionMessage appearance="warning"><Text>{extra}</Text></SectionMessage> : null}

      {loaded ? (
        <Stack space="space.150">
          <SectionMessage appearance="success" title={t['admin.sample.loaded_title']}>
            <Text>{loadedText(t, loaded, timeZone)}</Text>
            <List type="unordered">
              {loaded.workItems.map((key) => (
                <ListItem key={key}><Link href={`/browse/${key}`}>{key}</Link></ListItem>
              ))}
            </List>
          </SectionMessage>
          {restoreNotice ? (
            <SectionMessage appearance="warning" title={t['admin.sample.restore_title']}>
              <Text>{restoreNotice}</Text>
            </SectionMessage>
          ) : null}
          <Inline space="space.100">
            {restoreNotice ? (
              <LoadingButton appearance="primary" isLoading={busy} onClick={restore}>{t['admin.sample.restore']}</LoadingButton>
            ) : null}
            <Button appearance="default" isDisabled={busy} onClick={() => setConfirming(true)}>{t['admin.sample.remove']}</Button>
          </Inline>
        </Stack>
      ) : options.length === 0 ? (
        <SectionMessage appearance="warning"><Text>{t['admin.sample.no_projects']}</Text></SectionMessage>
      ) : (
        <Stack space="space.100">
          <Label labelFor="sample-project">{t['admin.sample.field_project']}</Label>
          <Select inputId="sample-project" options={options} value={options.find((o) => o.value === project)}
            onChange={(o: { value?: string } | null) => setProject(o?.value ?? null)} />
          <HelperMessage>{format(t['admin.sample.field_project_help'], { reports: state.reportCount })}</HelperMessage>
          <LoadingButton appearance="primary" isLoading={busy} isDisabled={!project} onClick={load}>{t['admin.sample.load']}</LoadingButton>
        </Stack>
      )}

      <ModalTransition>
        {confirming && loaded ? (
          <Modal onClose={() => setConfirming(false)}>
            <ModalHeader><ModalTitle>{t['admin.sample.remove_title']}</ModalTitle></ModalHeader>
            <ModalBody>
              <Text>{t['admin.sample.remove_body']}</Text>
              <List type="unordered">
                {removalLines(t, loaded).map((line) => <ListItem key={line}>{line}</ListItem>)}
              </List>
            </ModalBody>
            <ModalFooter>
              <Button appearance="subtle" onClick={() => setConfirming(false)}>{t['admin.cancel']}</Button>
              <Button appearance="danger" onClick={remove}>{t['admin.sample.remove']}</Button>
            </ModalFooter>
          </Modal>
        ) : null}
      </ModalTransition>
    </Stack>
  );
}
