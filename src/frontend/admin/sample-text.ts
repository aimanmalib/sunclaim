// Sentences for the "Sample data" tab, built from the message table. Pure, so tests cover both languages.
import { format, type Messages } from '../../i18n';
import type { RemovedSummary, SampleError, SampleRecord, SampleState } from '../../sample';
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

export const keptText = (t: Messages, r: RemovedSummary): string | null =>
  r.keptWorkItems.length > 0 ? format(t['admin.sample.kept'], { keys: r.keptWorkItems.join(', ') }) : null;

export const loadedText = (t: Messages, rec: SampleRecord): string =>
  format(t['admin.sample.loaded_body'], {
    installations: rec.installationIds.length,
    count: rec.workItems.length,
    project: rec.projectKey,
    date: rec.loadedAt.slice(0, 10),
  });

export const introText = (t: Messages, s: Pick<SampleState, 'installationCount' | 'reportCount'>): string =>
  format(t['admin.sample.intro'], { installations: s.installationCount, reports: s.reportCount });
