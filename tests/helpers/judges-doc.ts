import { readFileSync } from 'node:fs';

export function readDoc(rel: string): string {
  return readFileSync(new URL(`../../${rel}`, import.meta.url), 'utf8');
}

/** The «Try your own installation» section; it must sit after step 3 and before step 4. */
export function judgeSection(doc = readDoc('docs/JUDGES.md')): string {
  const start = doc.indexOf('## Try your own installation (');
  const three = doc.indexOf('## 3. ');
  const four = doc.indexOf('## 4. ');
  if (start < 0 || !(three < start && start < four)) throw new Error('«Try your own installation» must sit between steps 3 and 4');
  return doc.slice(start, four);
}
