// In-memory Jira for the sample loader: projects, work item creation and deletion, and reading a work item back the
// way src/jira.ts does (summary first, then the description lines), so the panel can route what was created.
import type { WorkItem } from '../../src/jira';
import type { ProjectRef, SampleJira } from '../../src/jira-write';

export class FakeJira implements SampleJira {
  readonly items = new Map<string, WorkItem>();
  projects: ProjectRef[] = [{ key: 'SV', name: 'Service', type: 'software' }];
  issueType: string | null = '10001';
  /** Create calls after this many succeed return null (Jira refused). */
  createLimit = Infinity;
  /** Keys Jira refuses to delete (no delete permission). */
  undeletable = new Set<string>();
  private n = 0;

  async listProjects() {
    return this.projects;
  }
  async issueTypeFor(projectKey: string) {
    return this.projects.some((p) => p.key === projectKey) ? this.issueType : null;
  }
  async createWorkItem(projectKey: string, _type: string, summary: string, lines: string[]) {
    if (this.n >= this.createLimit) return null;
    const key = `${projectKey}-${++this.n}`;
    this.items.set(key, { key, summary, text: [summary, ...lines].join('\n'), created: '2026-12-18T02:00:00.000+0000' });
    return key;
  }
  async deleteWorkItem(key: string) {
    if (this.undeletable.has(key)) return false;
    this.items.delete(key);
    return true;
  }
  readonly fetchWorkItem = async (key: string) => this.items.get(key) ?? null;
}
