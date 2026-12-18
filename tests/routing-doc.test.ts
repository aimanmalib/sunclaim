// docs/ROUTING.md is generated; a stale copy fails here. Regenerate with: bash scripts/jana-routing.sh
import { readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import defaults from '../config/warranty-terms.json';
import { parseTermsConfig, renderRoutingDoc } from '../engine/index';
import { TERMS } from './fixtures/terms';

const DOC = new URL('../docs/ROUTING.md', import.meta.url);

describe('docs/ROUTING.md', () => {
  const expected = renderRoutingDoc(parseTermsConfig(defaults));
  if (process.env.SUNCLAIM_WRITE_ROUTING === '1') writeFileSync(DOC, expected);

  it('matches the decision table and the default terms', () => {
    expect(readFileSync(DOC, 'utf8')).toBe(expected);
  });

  it('has one table row per fault cause × product × workmanship state, and one per term', () => {
    const doc = renderRoutingDoc(TERMS);
    expect(doc.match(/^\| (product|installation|unknown) \|/gm)).toHaveLength(3 * 3 * 2);
    expect(doc).toContain('| inverter | Testinv | 60 months | serial_photo, error_log |');
    expect(doc).toContain('## Terms (test terms)');
  });
});
