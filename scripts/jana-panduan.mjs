#!/usr/bin/env node
// Turns docs/JUDGES.md into site/data/judge-guide.json, the data behind the site's /judges page. The image build sees
// only site/, so the generated file is committed; tests/site-judges.test.ts converts again and rejects a stale copy.
// It reads the Markdown the guide uses (headings, paragraphs, lists, one table, bold, italic, code, links) and stops on
// anything it would otherwise drop or print raw.
//   node scripts/jana-panduan.mjs
import { readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const DOC = new URL('../docs/JUDGES.md', import.meta.url);
const OUT = new URL('../site/data/judge-guide.json', import.meta.url);
// The guide links to files next to it; on the site those links point at the same files in the repository.
const REPO_DOCS = 'https://github.com/aimanmalib/sunclaim/blob/main/docs/';

const TOKEN = /`([^`]+)`|\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/;

/** Inline Markdown as runs: a plain string, or { type, content } with runs inside (links also carry href). */
export function runs(text) {
  const out = [];
  let rest = text;
  for (let m = TOKEN.exec(rest); m; m = TOKEN.exec(rest)) {
    if (m.index) out.push(plain(rest.slice(0, m.index)));
    const [all, code, strong, em, label, href] = m;
    if (code !== undefined) out.push({ type: 'code', content: [code] });
    else if (strong !== undefined) out.push({ type: 'strong', content: runs(strong) });
    else if (em !== undefined) out.push({ type: 'em', content: runs(em) });
    else out.push({ type: 'link', href: absolute(href), content: runs(label) });
    rest = rest.slice(m.index + all.length);
  }
  if (rest) out.push(plain(rest));
  return out;
}

function plain(text) {
  if (/[*`]|\]\(/.test(text)) throw new Error(`Markdown left over in: ${text}`);
  return text;
}

function absolute(href) {
  if (/^https:\/\//.test(href)) return href;
  const path = posix.normalize(href);
  if (/^(\w+:|[/#]|\.\.)/.test(path)) throw new Error(`unsupported link: ${href}`);
  return REPO_DOCS + path;
}

const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => runs(c.trim()));

/** Blocks between two headings: { type: p, content } · { type: ol | ul, items } · { type: table, head, rows }. */
function blocks(lines) {
  const out = [];
  let open = null; // the paragraph or list item that a following line continues
  const flush = () => {
    if (!open) return;
    const content = runs(open.text);
    const last = out.at(-1);
    if (open.type === 'p') out.push({ type: 'p', content });
    else if (last?.type === open.type) last.items.push(content);
    else out.push({ type: open.type, items: [content] });
    open = null;
  };
  for (const line of lines) {
    const item = /^(\d+\.|-) (.*)$/.exec(line);
    if (!line.trim()) flush();
    else if (/^#|^>|^```|^ +(\d+\.|-) /.test(line)) throw new Error(`unsupported Markdown: ${line}`);
    else if (line.startsWith('|')) {
      flush();
      const last = out.at(-1);
      if (last?.type !== 'table') out.push({ type: 'table', head: cells(line), rows: [] });
      else if (!/^[|\s:-]+$/.test(line)) last.rows.push(cells(line));
    } else if (item) {
      flush();
      open = { type: item[1] === '-' ? 'ul' : 'ol', text: item[2] };
    } else if (open) open.text += ` ${line.trim()}`;
    else open = { type: 'p', text: line.trim() };
  }
  flush();
  return out;
}

const slug = (title) => title.toLowerCase().replace(/\(.*?\)/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');

/** The whole guide. `minutes` comes from the title, so the page never repeats that number by hand. */
export function convert(markdown) {
  const lines = markdown.replace(/^<!--.*?-->\n/gms, '').split('\n');
  const title = lines[0]?.startsWith('# ') ? lines[0].slice(2) : undefined;
  const minutes = Number(/\(about (\d+) minutes\)$/.exec(title ?? '')?.[1]);
  if (!minutes) throw new Error('the guide must start with «# … (about N minutes)»');
  const parts = [{ title: '', lines: [] }];
  for (const line of lines.slice(1)) {
    if (line.startsWith('## ')) parts.push({ title: line.slice(3), lines: [] });
    else parts.at(-1).lines.push(line);
  }
  const [intro, ...sections] = parts;
  return {
    _note: 'Generated from docs/JUDGES.md by scripts/jana-panduan.mjs. Do not edit: change the guide and run the script.',
    lang: 'en',
    minutes,
    intro: blocks(intro.lines),
    sections: sections.map((s) => ({ id: slug(s.title), title: s.title, blocks: blocks(s.lines) })),
  };
}

export const render = (markdown) => `${JSON.stringify(convert(markdown), null, 1)}\n`;

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(OUT, render(readFileSync(DOC, 'utf8')));
  console.log('site/data/judge-guide.json written');
}
