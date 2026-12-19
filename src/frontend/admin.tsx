// Jira admin page (jira:adminPage): warranty terms and the installation register. Only Jira admins see this page,
// and its resolver is a separate Forge function the work item panel cannot call.
import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Heading, Stack, Tab, TabList, TabPanel, Tabs, Text, useProductContext } from '@forge/react';
import { invoke } from '@forge/bridge';
import type { AdminResult, AdminState } from '../admin';
import type { TermsConfig } from '../../engine/terms';
import { messagesFor } from '../i18n';
import { TermsTab } from './admin/terms-tab';
import { InstallationsTab } from './admin/installations-tab';
import { SampleTab } from './admin/sample-tab';
import type { SampleResult, SampleState } from '../sample';
import { problemText } from './admin/shared';
import type { InstallationInput } from './admin/installation-draft';

const App = () => {
  const context = useProductContext();
  const t = messagesFor(context?.locale);
  const [state, setState] = useState<AdminState | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  // Bumped when terms change on the server, so the terms tab starts again from the saved copy.
  const [termsVersion, setTermsVersion] = useState(0);
  const [sample, setSample] = useState<SampleState | null>(null);
  const [sampleFailed, setSampleFailed] = useState(false);

  useEffect(() => {
    invoke<AdminResult>('getAdminState')
      .then((res) => {
        const r = res as AdminResult;
        if (r.ok) setState(r.state);
        else setFailed(true);
      })
      .catch(() => setFailed(true));
    // The sample tab loads on its own: listing projects must not hold up the terms and installations.
    invoke<SampleResult>('getSampleState')
      .then((res) => {
        const r = res as SampleResult;
        if (r.ok) setSample(r.state);
        else setSampleFailed(true);
      })
      .catch(() => setSampleFailed(true));
  }, []);

  /** Calls a resolver; null = Jira did not answer, otherwise the result (state already applied when ok). */
  const call = async (name: string, payload: Record<string, unknown>): Promise<AdminResult | null> => {
    setBusy(true);
    try {
      const r = (await invoke<AdminResult>(name, payload)) as AdminResult;
      if (r.ok) setState(r.state);
      return r;
    } catch {
      return null;
    } finally {
      setBusy(false);
    }
  };

  /** Loads or removes the sample, then refreshes the register shown on the installations tab. */
  const callSample = async (name: 'loadSample' | 'removeSample', payload: Record<string, unknown>): Promise<SampleResult | null> => {
    setBusy(true);
    try {
      const r = (await invoke<SampleResult>(name, payload)) as SampleResult;
      if (r.ok) setSample(r.state);
      const admin = (await invoke<AdminResult>('getAdminState')) as AdminResult;
      if (admin.ok) setState(admin.state);
      return r;
    } catch {
      return null;
    } finally {
      setBusy(false);
    }
  };

  if (failed) return <Text>{t['admin.load_error']}</Text>;
  if (!state) return <Text>{t['admin.loading']}</Text>;

  const saveTerms = async (terms: TermsConfig) => {
    const r = await call('saveTerms', { terms });
    return r === null ? null : r.ok ? [] : r.termsProblems ?? [];
  };
  const restoreTerms = async () => {
    const r = await call('resetTerms', {});
    if (r?.ok) setTermsVersion((v) => v + 1);
    return Boolean(r?.ok);
  };
  const saveInstallation = async (installation: InstallationInput, id: string | null) => {
    const r = await call('saveInstallation', { installation, ...(id ? { id } : {}) });
    return r === null ? null : r.ok ? [] : (r.problems ?? []).map((p) => problemText(t, p));
  };
  const removeInstallation = async (id: string) => Boolean((await call('deleteInstallation', { id }))?.ok);

  return (
    <Stack space="space.200">
      <Heading size="medium">{t['admin.title']}</Heading>
      <Text>{t['admin.intro']}</Text>
      <Tabs id="sunclaim-admin-tabs">
        <TabList>
          <Tab>{t['admin.tab_terms']}</Tab>
          <Tab>{t['admin.tab_installations']}</Tab>
          <Tab>{t['admin.tab_sample']}</Tab>
        </TabList>
        <TabPanel>
          <TermsTab key={termsVersion} t={t} saved={state.terms} source={state.source} busy={busy} onSave={saveTerms} onRestore={restoreTerms} />
        </TabPanel>
        <TabPanel>
          <InstallationsTab t={t} terms={state.terms} installations={state.installations} busy={busy}
            onSave={saveInstallation} onRemove={removeInstallation} />
        </TabPanel>
        <TabPanel>
          {sample ? <SampleTab t={t} state={sample} busy={busy} locale={context?.locale}
            timeZone={context?.timezone} onCall={callSample} />
            : <Text>{sampleFailed ? t['admin.load_error'] : t['admin.loading']}</Text>}
        </TabPanel>
      </Tabs>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
