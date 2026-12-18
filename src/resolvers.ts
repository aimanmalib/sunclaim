// Resolvers for the Jira work item panel. The work item key always comes from the Forge context, never the payload,
// so a panel can only read and answer for the work item it is shown on.
import Resolver from '@forge/resolver';
import { panelApi } from './panel';

const api = panelApi();
const resolver = new Resolver();

export const issueKeyOf = (context: unknown): string | null =>
  (context as { extension?: { issue?: { key?: string } } })?.extension?.issue?.key ?? null;

resolver.define('getPanel', async ({ context }) => {
  const issueKey = issueKeyOf(context);
  const r = await api.getPanel(issueKey);
  console.log('getPanel', JSON.stringify({ issueKey, decision: r.ok ? r.view.result.decision : r.error }));
  return r;
});
resolver.define('saveAnswers', ({ context, payload }) => api.saveAnswers(issueKeyOf(context), payload));
resolver.define('getDraft', ({ context, payload }) => api.getDraft(issueKeyOf(context), (payload as { locale?: unknown })?.locale));

export const handler = resolver.getDefinitions();
