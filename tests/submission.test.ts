// docs/SUBMISSION.md is the source of the Devpost form: the form sheet reads one section per field.
// These checks keep the fields that the form needs and that the sheet cannot fill from anywhere else.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DOC = new URL('../docs/SUBMISSION.md', import.meta.url);

function section(doc: string, title: string): string | undefined {
  const lines = doc.split('\n');
  const start = lines.indexOf(`## ${title}`);
  if (start < 0) return undefined;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith('## '));
  return (end < 0 ? rest : rest.slice(0, end)).join('\n').trim();
}

function formProblems(doc: string): string[] {
  const problems: string[] = [];
  const start = section(doc, 'Start date');
  if (!start) problems.push('Start date: section missing');
  else {
    if (!/^- Start date: 11 December 2026$/m.test(start)) problems.push('Start date: not 11 December 2026');
    if (!/^- New or existing project: New$/m.test(start)) problems.push('Start date: project not marked New');
  }

  const link = section(doc, 'Installation link');
  if (!link) problems.push('Installation link: section missing');
  else if (!/^https:\/\/developer\.atlassian\.com\/console\/install\/\S+$/.test(link))
    problems.push('Installation link: not one Developer Console install link');
  else if (!link.includes(section(doc, 'App ID') ?? '\0'))
    problems.push('Installation link: not for this app ID');

  const gallery = section(doc, 'Image gallery');
  if (!gallery) problems.push('Image gallery: section missing');
  else {
    const captions = gallery.split('\n').filter((l) => /^\d+\. /.test(l));
    if (captions.length < 6 || captions.length > 8) problems.push(`Image gallery: ${captions.length} captions, want 6–8`);
    captions.forEach((c, i) => {
      if (!c.startsWith(`${i + 1}. `)) problems.push(`Image gallery: caption ${i + 1} out of order`);
    });
    const first = captions[0] ?? '';
    if (!/Manufacturer claim|Installer workmanship/i.test(first) || !/until \d{4}-\d{2}-\d{2}/.test(first))
      problems.push('Image gallery: caption 1 must say who pays and the warranty end date');
  }

  const boxes = section(doc, 'Eligibility checkboxes');
  if (!boxes) problems.push('Eligibility checkboxes: section missing');
  else {
    const ticked = boxes.split('\n').filter((l) => l.startsWith('- [x] '));
    const open = boxes.split('\n').filter((l) => l.startsWith('- [ ] '));
    if (ticked.length !== 4 || open.length) problems.push('Eligibility checkboxes: want four ticked boxes');
  }

  if (/filled in on the form from the developer console/.test(doc))
    problems.push('Intro still says the link and gallery are filled in elsewhere');
  return problems;
}

describe('docs/SUBMISSION.md form fields', () => {
  const doc = readFileSync(DOC, 'utf8');

  it('has the start date, the production install link, 6–8 gallery captions and the eligibility boxes', () => {
    expect(formProblems(doc)).toEqual([]);
  });

  it('flags each kind of broken field (checks fail on a sabotaged copy)', () => {
    const broken = (from: string | RegExp, to: string) => formProblems(doc.replace(from, to));
    expect(broken('11 December 2026', '12 December 2026')).toContain('Start date: not 11 December 2026');
    expect(broken('https://developer.atlassian.com/console/install/', 'https://example.com/')).toContain(
      'Installation link: not one Developer Console install link',
    );
    expect(broken(/^8\. .*\n/m, '')).toEqual([]);
    expect(broken(/^[3-8]\. .*\n/gm, '')).toContain('Image gallery: 2 captions, want 6–8');
    expect(broken(/^1\. Manufacturer claim.*$/m, '1. The panel.')).toContain(
      'Image gallery: caption 1 must say who pays and the warranty end date',
    );
    expect(broken('- [x] Age', '- [ ] Age')).toContain('Eligibility checkboxes: want four ticked boxes');
    expect(broken('## Start date', '## Started')).toContain('Start date: section missing');
  });
});
