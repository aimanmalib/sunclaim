// Jira calls the `record-decision` Rovo action makes, as the person talking to the agent: add the decision as a comment
// and hand the work item back to its reporter (scope write:jira-work). Jira's own REST API inside the site.
import api, { route } from '@forge/api';
import { textToAdf } from './adf';

export interface DecisionJira {
  /** True when Jira accepted the comment. */
  addComment(issueKey: string, lines: string[]): Promise<boolean>;
  /** Account id of the work item's reporter, or null when Jira gives none. */
  reporterOf(issueKey: string): Promise<string | null>;
  /** True when Jira accepted the new assignee. */
  assign(issueKey: string, accountId: string): Promise<boolean>;
}

const json = { Accept: 'application/json', 'Content-Type': 'application/json' };
const log = (what: string, detail: Record<string, unknown>) => console.log(what, JSON.stringify(detail));

export function reporterAccountId(body: unknown): string | null {
  const reporter = (body as { fields?: { reporter?: { accountId?: unknown } } })?.fields?.reporter;
  return typeof reporter?.accountId === 'string' && reporter.accountId ? reporter.accountId : null;
}

export const forgeDecisionJira: DecisionJira = {
  async addComment(issueKey, lines) {
    const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
      method: 'POST',
      headers: json,
      body: JSON.stringify({ body: textToAdf(lines) }),
    });
    if (!res.ok) log('addComment', { issueKey, status: res.status });
    return res.ok;
  },
  async reporterOf(issueKey) {
    const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}?fields=reporter`, { headers: json });
    if (!res.ok) {
      log('reporterOf', { issueKey, status: res.status });
      return null;
    }
    return reporterAccountId(await res.json());
  },
  async assign(issueKey, accountId) {
    const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueKey}/assignee`, {
      method: 'PUT',
      headers: json,
      body: JSON.stringify({ accountId }),
    });
    if (!res.ok) log('assign', { issueKey, status: res.status });
    return res.ok;
  },
};
