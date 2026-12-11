// Resolvers for the Jira work item panel.
import Resolver from '@forge/resolver';
import { DECISIONS } from '../engine/index';

const resolver = new Resolver();

resolver.define('getPanelState', ({ context }) => {
  const issueKey: string | null = (context as { extension?: { issue?: { key?: string } } })?.extension?.issue?.key ?? null;
  console.log('getPanelState', JSON.stringify({ issueKey }));
  return { issueKey, decisions: [...DECISIONS] };
});

export const handler = resolver.getDefinitions();
