// The sample loader's Jira calls and the panel's work item read, made over Jira's REST API with an API token instead
// of from inside Forge. Only the measurement script uses this (scripts/ukur-tapak.sh); the app never does. The request
// bodies and the response parsing are the app's own (textToAdf, pickIssueType, toWorkItem), so what the script measures
// is how a real Jira site stores and returns what the app writes.
import { textToAdf } from '../../src/adf';
import { toWorkItem, type FetchWorkItem } from '../../src/jira';
import { pickIssueType, type SampleJira } from '../../src/jira-write';

export interface RestJiraOptions {
  /** Site host, with or without https:// (for example example.atlassian.net). */
  site: string;
  email: string;
  token: string;
  fetchImpl?: typeof fetch;
}

export type RestJira = SampleJira & { fetchWorkItem: FetchWorkItem; calls: { method: string; path: string; status: number }[] };

export function restJira(opts: RestJiraOptions): RestJira {
  const base = `https://${opts.site.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  const auth = `Basic ${Buffer.from(`${opts.email}:${opts.token}`).toString('base64')}`;
  const doFetch = opts.fetchImpl ?? fetch;
  const calls: RestJira['calls'] = [];

  async function call(method: string, path: string, body?: unknown): Promise<{ ok: boolean; status: number; json: unknown }> {
    const res = await doFetch(base + path, {
      method,
      headers: { Authorization: auth, Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    calls.push({ method, path: path.split('?')[0]!, status: res.status });
    const text = await res.text();
    return { ok: res.ok, status: res.status, json: text ? JSON.parse(text) : null };
  }

  return {
    calls,
    async listProjects() {
      const r = await call('GET', '/rest/api/3/project/search?maxResults=50&orderBy=name');
      const values = r.ok ? ((r.json as { values?: { key?: unknown; name?: unknown }[] }).values ?? []) : [];
      return values
        .filter((p) => typeof p.key === 'string')
        .map((p) => ({ key: p.key as string, name: typeof p.name === 'string' ? p.name : (p.key as string) }));
    },
    async issueTypeFor(projectKey) {
      const r = await call('GET', `/rest/api/3/issue/createmeta/${encodeURIComponent(projectKey)}/issuetypes`);
      return r.ok ? pickIssueType(r.json) : null;
    },
    async createWorkItem(projectKey, issueTypeId, summary, lines) {
      const r = await call('POST', '/rest/api/3/issue', {
        fields: { project: { key: projectKey }, issuetype: { id: issueTypeId }, summary, description: textToAdf(lines) },
      });
      const key = r.ok ? (r.json as { key?: unknown }).key : null;
      return typeof key === 'string' ? key : null;
    },
    async deleteWorkItem(key) {
      const r = await call('DELETE', `/rest/api/3/issue/${encodeURIComponent(key)}`);
      return r.ok || r.status === 404;
    },
    async fetchWorkItem(key) {
      const r = await call('GET', `/rest/api/3/issue/${encodeURIComponent(key)}?fields=summary,description,created`);
      return r.ok ? toWorkItem(key, r.json) : null;
    },
  };
}
