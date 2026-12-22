// docs/SUBMISSION.md is the source of the Devpost form: the form sheet reads one section per field.
// These checks keep the fields that the form needs and that the sheet cannot fill from anywhere else.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const DOC = new URL('../docs/SUBMISSION.md', import.meta.url);
const ROOT = new URL('../', import.meta.url);
const GALLERY = JSON.parse(readFileSync(new URL('docs/gallery/sources.json', ROOT), 'utf8')) as {
  ratio: [number, number];
  maxBytes: number;
  captionMax: number;
};

// Width and height from the PNG header (IHDR), so the test needs no image library.
function pngSize(path: URL): [number, number] | undefined {
  const b = readFileSync(path);
  if (b.toString('latin1', 1, 4) !== 'PNG') return undefined;
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

function imageProblems(captions: string[], root: URL = ROOT): string[] {
  const problems: string[] = [];
  const [rw, rh] = GALLERY.ratio;
  captions.forEach((c, i) => {
    const m = /^\d+\. `(docs\/gallery\/[\w-]+\.png)` \S/.exec(c);
    const rel = m?.[1];
    if (!rel) return problems.push(`Image gallery: caption ${i + 1} has no docs/gallery/*.png file`);
    // Devpost caps each gallery caption; the sheet pastes the text after the file name as it is.
    const text = c.slice(c.indexOf(rel) + rel.length + 2);
    if (text.length > GALLERY.captionMax)
      problems.push(`Image gallery: caption ${i + 1} is ${text.length} characters, over ${GALLERY.captionMax}`);
    const file = new URL(rel, root);
    if (!existsSync(file)) return problems.push(`Image gallery: ${rel} missing`);
    if (statSync(file).size > GALLERY.maxBytes) problems.push(`Image gallery: ${rel} over ${GALLERY.maxBytes} bytes`);
    const size = pngSize(file);
    if (!size || size[0] * rh !== size[1] * rw) problems.push(`Image gallery: ${rel} not ${rw}:${rh}`);
  });
  return problems;
}

function section(doc: string, title: string): string | undefined {
  const lines = doc.split('\n');
  const start = lines.indexOf(`## ${title}`);
  if (start < 0) return undefined;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith('## '));
  return (end < 0 ? rest : rest.slice(0, end)).join('\n').trim();
}

const CRITERIA = ['Technological Implementation', 'Design', 'Potential Impact', 'Innovation/Idea', 'Presentation'];

// The form has no field for the bonus write-up, so it closes the About text, followed by one line of evidence per
// judging criterion. The `## Bonus prize write-up` section stays as the source the form sheet reads.
function aboutProblems(doc: string): string[] {
  const problems: string[] = [];
  const about = section(doc, 'About the project') ?? '';
  const subs = about.split(/^### /m).slice(1).map((b) => {
    const [title = '', ...body] = b.split('\n');
    return { title, body: body.join('\n').trim() };
  });
  const last = subs.slice(-2).map((x) => x.title);
  if (last.join('|') !== 'Best Agents - Rovo/Assignable agents|For judges: criteria and evidence')
    problems.push(`About: last subsections are ${last.join(', ')}`);
  const bonus = subs.find((x) => x.title === 'Best Agents - Rovo/Assignable agents')?.body;
  if (!bonus || bonus !== section(doc, 'Bonus prize write-up')) problems.push('About: bonus write-up differs from its section');
  const lines = (subs.find((x) => x.title === 'For judges: criteria and evidence')?.body ?? '')
    .split('\n')
    .filter((l) => l.startsWith('- '));
  const named = lines.map((l) => /^- \*\*([^*]+):\*\* \S/.exec(l)?.[1]);
  if (named.join('|') !== CRITERIA.join('|')) problems.push(`About: criteria lines are ${named.join(', ')}`);
  const repo = 'https://github.com/aimanmalib/sunclaim/blob/main/';
  lines.forEach((l) => {
    for (const m of l.matchAll(/https:\/\/github\.com\/aimanmalib\/sunclaim\/blob\/main\/(\S+)/g)) {
      const rel = m[1] ?? '';
      if (!existsSync(new URL(rel, ROOT))) problems.push(`About: ${repo}${rel} missing`);
    }
  });
  return problems;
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
    problems.push(...imageProblems(captions));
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
  problems.push(...aboutProblems(doc));
  return problems;
}

describe('docs/SUBMISSION.md form fields', () => {
  const doc = readFileSync(DOC, 'utf8');

  it('has the start date, the production install link, 6–8 gallery images with captions, the eligibility boxes and the bonus write-up closing About', () => {
    expect(formProblems(doc)).toEqual([]);
  });

  it('links one demo video everywhere: the form, both READMEs and the site', () => {
    const videos = (rel: string) => [...new Set(readFileSync(new URL(rel, ROOT), 'utf8').match(/https:\/\/youtu\.be\/[\w-]+/g))];
    const form = /^## Video demo link\n\n(https:\/\/youtu\.be\/[\w-]{11}) /m.exec(doc)?.[1];
    expect(form).toBeDefined();
    for (const rel of ['docs/SUBMISSION.md', 'README.md', 'README.ms.md', 'site/kit.config.json']) expect(videos(rel), rel).toEqual([form]);
  });

  it('flags each kind of broken field (checks fail on a sabotaged copy)', () => {
    const broken = (from: string | RegExp, to: string) => formProblems(doc.replace(from, to));
    expect(broken('11 December 2026', '12 December 2026')).toContain('Start date: not 11 December 2026');
    expect(broken('https://developer.atlassian.com/console/install/', 'https://example.com/')).toContain(
      'Installation link: not one Developer Console install link',
    );
    expect(broken(/^8\. .*\n/m, '')).toEqual([]);
    expect(broken(/^[3-8]\. .*\n/gm, '')).toContain('Image gallery: 2 captions, want 6–8');
    expect(broken('docs/gallery/03-product-fault-chosen.png', 'docs/gallery/03-gone.png')).toContain(
      'Image gallery: docs/gallery/03-gone.png missing',
    );
    expect(broken('docs/gallery/05-claim-pack-draft.png', 'docs/gallery/../../video/assets/shots/06-draft.png')).toEqual([
      'Image gallery: caption 5 has no docs/gallery/*.png file',
    ]);
    expect(broken('`docs/gallery/06-admin-terms.png` ', '')).toContain(
      'Image gallery: caption 6 has no docs/gallery/*.png file',
    );
    expect(broken(/^1\. `[^`]+` Manufacturer claim.*$/m, '1. `docs/gallery/01-manufacturer-claim.png` The panel.')).toContain(
      'Image gallery: caption 1 must say who pays and the warranty end date',
    );
    expect(broken(/^(2\. `[^`]+` .*)$/m, '$1 ' + 'x'.repeat(GALLERY.captionMax))).toContainEqual(
      expect.stringMatching(new RegExp(`^Image gallery: caption 2 is \\d+ characters, over ${GALLERY.captionMax}$`)),
    );
    expect(broken('- [x] Age', '- [ ] Age')).toContain('Eligibility checkboxes: want four ticked boxes');
    expect(broken('## Start date', '## Started')).toContain('Start date: section missing');
    expect(broken('### For judges: criteria and evidence', '### Judges')).toContain(
      'About: last subsections are Best Agents - Rovo/Assignable agents, Judges',
    );
    expect(broken('### Limits\n', '### Best Agents - Rovo/Assignable agents\n')).toContain(
      'About: bonus write-up differs from its section',
    );
    expect(broken('nothing changes without a yes', 'nothing changes')).toContain(
      'About: bonus write-up differs from its section',
    );
    expect(broken('- **Design:** ', '- ')).toContain(
      'About: criteria lines are Technological Implementation, , Potential Impact, Innovation/Idea, Presentation',
    );
    expect(broken('main/docs/SOURCES.md', 'main/docs/SOURCE.md')).toContain(
      'About: https://github.com/aimanmalib/sunclaim/blob/main/docs/SOURCE.md missing',
    );
  });
});
