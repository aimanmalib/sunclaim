// Atlassian Document Format (Jira rich text) → plain text, one line per paragraph, list item, heading or table row,
// so labelled lines such as "Serial number: …" survive. Unknown nodes contribute their children's text.

interface AdfNode {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  content?: AdfNode[];
}

const BLOCKS = new Set(['paragraph', 'heading', 'listItem', 'tableRow', 'codeBlock', 'blockquote', 'panel', 'rule']);

export function adfToText(doc: unknown): string {
  if (typeof doc === 'string') return doc;
  const out: string[] = [];
  let line = '';
  const flush = () => {
    if (line.trim()) out.push(line.trim());
    line = '';
  };
  const walk = (n: AdfNode | undefined) => {
    if (!n || typeof n !== 'object') return;
    if (n.type === 'text' && typeof n.text === 'string') line += n.text;
    else if (n.type === 'hardBreak') flush();
    else if (n.type === 'mention' || n.type === 'emoji') line += String(n.attrs?.text ?? '');
    else if (n.type === 'tableCell' || n.type === 'tableHeader') line += line ? ' ' : '';
    if (BLOCKS.has(n.type ?? '')) flush();
    for (const child of Array.isArray(n.content) ? n.content : []) walk(child);
    if (BLOCKS.has(n.type ?? '')) flush();
  };
  walk(doc as AdfNode);
  flush();
  return out.join('\n');
}

/** Plain lines → an ADF document with one paragraph per line (the reverse of adfToText for plain text). */
export function textToAdf(lines: string[]): { type: 'doc'; version: 1; content: unknown[] } {
  return {
    type: 'doc',
    version: 1,
    content: lines.filter((l) => l.trim()).map((l) => ({ type: 'paragraph', content: [{ type: 'text', text: l }] })),
  };
}
