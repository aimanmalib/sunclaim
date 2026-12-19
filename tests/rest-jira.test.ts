// The REST stand-in the site measurement uses (scripts/ukur-tapak/rest-jira.ts): it must send what the app sends and
// read responses the way the app reads them.
import { describe, expect, it } from 'vitest';
import { restJira } from '../scripts/ukur-tapak/rest-jira';

type Seen = { url: string; method: string; auth: string | null; body: unknown };

function fakeFetch(responses: Record<string, { status: number; body?: unknown }>) {
  const seen: Seen[] = [];
  const impl = (async (url: string, init: RequestInit) => {
    const method = init.method ?? 'GET';
    const headers = init.headers as Record<string, string>;
    seen.push({ url, method, auth: headers.Authorization ?? null, body: init.body ? JSON.parse(String(init.body)) : undefined });
    const path = new URL(url).pathname;
    const r = responses[`${method} ${path}`] ?? { status: 404 };
    return new Response(r.body === undefined ? '' : JSON.stringify(r.body), { status: r.status });
  }) as unknown as typeof fetch;
  return { impl, seen };
}

const opts = { site: 'https://example.atlassian.net/', email: 'a@example.com', token: 't' };

describe('restJira', () => {
  it('creates a work item with the app body and basic auth on the site host', async () => {
    const f = fakeFetch({ 'POST /rest/api/3/issue': { status: 201, body: { key: 'SV-7' } } });
    const jira = restJira({ ...opts, fetchImpl: f.impl });
    expect(await jira.createWorkItem('SV', '10001', 'Inverter fault', ['Serial number: X-1', ''])).toBe('SV-7');
    expect(f.seen[0]!.url).toBe('https://example.atlassian.net/rest/api/3/issue');
    expect(f.seen[0]!.auth).toBe(`Basic ${Buffer.from('a@example.com:t').toString('base64')}`);
    expect(f.seen[0]!.body).toEqual({
      fields: {
        project: { key: 'SV' },
        issuetype: { id: '10001' },
        summary: 'Inverter fault',
        description: { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Serial number: X-1' }] }] },
      },
    });
  });

  it('returns null when Jira refuses a create, and counts a 404 delete as gone', async () => {
    const f = fakeFetch({ 'POST /rest/api/3/issue': { status: 400, body: { errors: {} } }, 'DELETE /rest/api/3/issue/SV-1': { status: 403 } });
    const jira = restJira({ ...opts, fetchImpl: f.impl });
    expect(await jira.createWorkItem('SV', '1', 's', [])).toBeNull();
    expect(await jira.deleteWorkItem('SV-1')).toBe(false);
    expect(await jira.deleteWorkItem('SV-2')).toBe(true);
    expect(jira.calls.map((c) => c.status)).toEqual([400, 403, 404]);
  });

  it('reads projects, the standard issue type and a work item as the app does', async () => {
    const f = fakeFetch({
      'GET /rest/api/3/project/search': { status: 200, body: { values: [{ key: 'SV', name: 'Service', projectTypeKey: 'software' }, { name: 'no key' }] } },
      'GET /rest/api/3/issue/createmeta/SV/issuetypes': {
        status: 200,
        body: { issueTypes: [{ id: '5', subtask: true }, { id: '7', hierarchyLevel: 1 }, { id: '9', hierarchyLevel: 0 }] },
      },
      'GET /rest/api/3/issue/SV-3': {
        status: 200,
        body: { key: 'SV-3', fields: { summary: 'S', created: '2026-12-18T02:00:00.000+0000', description: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'L1' }] }] } } },
      },
    });
    const jira = restJira({ ...opts, fetchImpl: f.impl });
    expect(await jira.listProjects()).toEqual([{ key: 'SV', name: 'Service', type: 'software' }]);
    expect(await jira.issueTypeFor('SV')).toBe('9');
    expect(await jira.fetchWorkItem('SV-3')).toEqual({ key: 'SV-3', summary: 'S', text: 'S\nL1', created: '2026-12-18T02:00:00.000+0000' });
    expect(await jira.fetchWorkItem('SV-404')).toBeNull();
  });
});
