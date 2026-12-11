import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Heading, List, ListItem, Lozenge, Stack, Text, useProductContext } from '@forge/react';
import { invoke } from '@forge/bridge';
import { messagesFor } from '../i18n';

interface PanelState {
  issueKey: string | null;
  decisions: string[];
}

const App = () => {
  const context = useProductContext();
  const t = messagesFor(context?.locale);
  const [state, setState] = useState<PanelState | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    invoke<PanelState>('getPanelState')
      .then((r) => setState(r as PanelState)).catch(() => setFailed(true));
  }, []);

  if (failed) return <Text>{t['panel.error']}</Text>;
  if (!state) return <Text>{t['panel.loading']}</Text>;
  return (
    <Stack space="space.100">
      <Heading size="small">{t['panel.title']}</Heading>
      <Text>{t['panel.intro']}</Text>
      <List type="unordered">
        {state.decisions.map((d) => (
          <ListItem key={d}>
            <Lozenge>{t[`decision.${d}` as keyof typeof t] ?? d}</Lozenge>
          </ListItem>
        ))}
      </List>
      <Text>{t['panel.human_sends']}</Text>
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
