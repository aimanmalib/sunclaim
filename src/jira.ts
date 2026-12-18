// Reads the work item the panel is shown on, as the signed-in user (scope read:jira-work). Jira's own REST API inside
// the site: not outbound network.
import api, { route } from '@forge/api';
import { adfToText } from './adf';

export interface WorkItem {
  key: string;
  summary: string;
  /** Summary and description as plain text, summary first. */
  text: string;
  /** Jira "created" timestamp, used as the report date when the text names none. */
  created: string | null;
}

export type FetchWorkItem = (issueKey: string) => Promise<WorkItem | null>;

export function toWorkItem(key: string, body: unknown): WorkItem {
  const fields = ((body as { fields?: Record<string, unknown> })?.fields ?? {}) as Record<string, unknown>;
  const summary = typeof fields.summary === 'string' ? fields.summary : '';
  const description = fields.description ? adfToText(fields.description) : '';
  const ownKey = (body as { key?: unknown })?.key;
  return {
    key: typeof ownKey === 'string' && ownKey ? ownKey : key,
    summary,
    text: [summary, description].filter(Boolean).join('\n'),
    created: typeof fields.created === 'string' ? fields.created : null,
  };
}

export const fetchWorkItem: FetchWorkItem = async (issueKey) => {
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description,created`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    console.log('fetchWorkItem', JSON.stringify({ issueKey, status: res.status }));
    return null;
  }
  return toWorkItem(issueKey, await res.json());
};
