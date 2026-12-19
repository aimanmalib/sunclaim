// Sentences for the "Sample data" tab, built from the message table. Pure, so tests cover both languages.
import { format, type Messages } from '../../i18n';
import type { ProjectRef } from '../../jira-write';
import type { RemovedSummary, SampleError, SampleRecord, SampleState } from '../../sample';
import { needsRestore } from '../../sample-restore';
import { lookup } from '../../../engine/text';

export const sampleErrorText = (t: Messages, error: SampleError, serials: string[] = []): string =>
  format(lookup(t as Record<string, string>, `admin.sample.error.${error}`, error), { serials: serials.join(', ') });

/** What "Remove sample" deletes, listed in the confirmation dialog before anything happens. */
export function removalLines(t: Messages, rec: SampleRecord): string[] {
  const lines: string[] = [];
  if (rec.workItems.length > 0) {
    lines.push(format(t['admin.sample.remove_items'], { count: rec.workItems.length, keys: rec.workItems.join(', ') }));
  }
  if (rec.installationIds.length > 0) lines.push(format(t['admin.sample.remove_installations'], { count: rec.installationIds.length }));
  if (rec.workItems.length > 0) lines.push(t['admin.sample.remove_answers']);
  return lines;
}

export const removedText = (t: Messages, r: RemovedSummary): string =>
  format(t['admin.sample.removed'], { items: r.workItems.length, installations: r.installations });

/** The restore notice for sample work items left without their installations; null when nothing needs restoring. */
export const restoreText = (t: Messages, rec: SampleRecord): string | null =>
  needsRestore(rec) ? format(t['admin.sample.restore_body'], { keys: rec.workItems.join(', ') }) : null;

export const keptText = (t: Messages, r: RemovedSummary): string | null =>
  r.keptWorkItems.length > 0 ? format(t['admin.sample.kept'], { keys: r.keptWorkItems.join(', ') }) : null;

/**
 * The calendar date of an ISO instant in the admin's time zone (YYYY-MM-DD). Without a usable time zone the date is
 * the UTC one and says so, so a reader never mistakes it for their own day.
 */
export function dateInZone(iso: string, timeZone?: string | null): string {
  const instant = new Date(iso);
  if (Number.isNaN(instant.getTime())) return iso;
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
        .formatToParts(instant);
      const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
      return `${get('year')}-${get('month')}-${get('day')}`;
    } catch {
      // Unknown time zone name: fall through to UTC.
    }
  }
  return `${instant.toISOString().slice(0, 10)} UTC`;
}

export const loadedText = (t: Messages, rec: SampleRecord, timeZone?: string | null): string =>
  format(t['admin.sample.loaded_body'], {
    installations: rec.installationIds.length,
    count: rec.workItems.length,
    project: rec.projectKey,
    date: dateInZone(rec.loadedAt, timeZone),
  });

export const introText = (t: Messages, s: Pick<SampleState, 'installationCount' | 'reportCount'>): string =>
  format(t['admin.sample.intro'], { installations: s.installationCount, reports: s.reportCount });

/**
 * The project the Sample data tab selects first: the first software project, because only work items in a software
 * project can be assigned to the Rovo agent (ADR 0011); otherwise the first project; none when the list is empty.
 */
export function defaultProjectKey(projects: ProjectRef[]): string | null {
  return (projects.find((p) => p.type === 'software') ?? projects[0])?.key ?? null;
}
