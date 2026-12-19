// Jira calls the admin page's sample loader makes, as the signed-in admin: list projects, pick an issue type, create
// and delete the sample work items (scopes read:jira-work + write:jira-work). Jira's own REST API inside the site.
import api, { route } from '@forge/api';
import { textToAdf } from './adf';

export interface ProjectRef {
  key: string;
  name: string;
  /** Jira's projectTypeKey (software, business, service_desk); absent when Jira did not say. */
  type?: string;
}

/** Projects from a /rest/api/3/project/search response, in Jira's order; entries without a key are skipped. */
export function projectsFrom(body: unknown): ProjectRef[] {
  const values = ((body ?? {}) as { values?: { key?: unknown; name?: unknown; projectTypeKey?: unknown }[] }).values;
  return (Array.isArray(values) ? values : [])
    .filter((p) => typeof p.key === 'string')
    .map((p) => {
      const ref: ProjectRef = { key: p.key as string, name: typeof p.name === 'string' ? p.name : (p.key as string) };
      if (typeof p.projectTypeKey === 'string') ref.type = p.projectTypeKey;
      return ref;
    });
}

export interface SampleJira {
  listProjects(): Promise<ProjectRef[]>;
  /** A standard (not sub-task) work item type of the project, or null when the admin cannot create work items there. */
  issueTypeFor(projectKey: string): Promise<string | null>;
  /** Creates a work item and returns its key, or null when Jira refused. */
  createWorkItem(projectKey: string, issueTypeId: string, summary: string, lines: string[]): Promise<string | null>;
  /** True when the work item is gone (deleted now, or already deleted). */
  deleteWorkItem(key: string): Promise<boolean>;
}

const json = { Accept: 'application/json', 'Content-Type': 'application/json' };
const log = (what: string, detail: Record<string, unknown>) => console.log(what, JSON.stringify(detail));

interface IssueTypeMeta {
  id?: unknown;
  subtask?: unknown;
  hierarchyLevel?: unknown;
}

/** First standard type: not a sub-task and at the story/task level (hierarchy 0) when Jira says so. */
export function pickIssueType(body: unknown): string | null {
  const b = (body ?? {}) as { issueTypes?: IssueTypeMeta[]; values?: IssueTypeMeta[] };
  const types = Array.isArray(b.issueTypes) ? b.issueTypes : Array.isArray(b.values) ? b.values : [];
  const ok = types.filter((t) => typeof t.id === 'string' && t.subtask !== true);
  const standard = ok.find((t) => t.hierarchyLevel === 0) ?? ok.find((t) => t.hierarchyLevel === undefined);
  return standard ? (standard.id as string) : null;
}

export const forgeSampleJira: SampleJira = {
  async listProjects() {
    const res = await api.asUser().requestJira(route`/rest/api/3/project/search?maxResults=50&orderBy=name`, { headers: json });
    if (!res.ok) {
      log('listProjects', { status: res.status });
      return [];
    }
    return projectsFrom(await res.json());
  },
  async issueTypeFor(projectKey) {
    const res = await api.asUser().requestJira(route`/rest/api/3/issue/createmeta/${projectKey}/issuetypes`, { headers: json });
    if (!res.ok) {
      log('issueTypeFor', { projectKey, status: res.status });
      return null;
    }
    return pickIssueType(await res.json());
  },
  async createWorkItem(projectKey, issueTypeId, summary, lines) {
    const res = await api.asUser().requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: json,
      body: JSON.stringify({ fields: { project: { key: projectKey }, issuetype: { id: issueTypeId }, summary, description: textToAdf(lines) } }),
    });
    if (!res.ok) {
      log('createWorkItem', { projectKey, status: res.status });
      return null;
    }
    const body = (await res.json()) as { key?: unknown };
    return typeof body.key === 'string' ? body.key : null;
  },
  async deleteWorkItem(key) {
    const res = await api.asUser().requestJira(route`/rest/api/3/issue/${key}`, { method: 'DELETE', headers: json });
    if (!res.ok && res.status !== 404) log('deleteWorkItem', { key, status: res.status });
    return res.ok || res.status === 404;
  },
};
