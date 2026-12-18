import { describe, expect, it } from 'vitest';
import { adfToText } from '../src/adf';
import { toWorkItem } from '../src/jira';

const p = (...content: unknown[]) => ({ type: 'paragraph', content });
const text = (t: string, marks?: unknown[]) => ({ type: 'text', text: t, ...(marks ? { marks } : {}) });

describe('Jira rich text to plain text', () => {
  it('keeps one line per paragraph, list item and hard break, so labelled lines survive', () => {
    const doc = {
      type: 'doc',
      content: [
        p(text('Serial number: ', [{ type: 'strong' }]), text('TC-INV-1')),
        { type: 'bulletList', content: [{ type: 'listItem', content: [p(text('Cause: wiring'))] }] },
        p(text('line one'), { type: 'hardBreak' }, text('line two')),
      ],
    };
    expect(adfToText(doc)).toBe('Serial number: TC-INV-1\nCause: wiring\nline one\nline two');
  });

  it('passes plain strings through and ignores junk', () => {
    expect(adfToText('Serial: X1')).toBe('Serial: X1');
    expect(adfToText(null)).toBe('');
    expect(adfToText({ type: 'doc', content: [null, 3] })).toBe('');
  });

  it('builds a work item from a Jira REST body: summary first, then description', () => {
    const item = toWorkItem('MSD-1', { fields: { summary: 'Inverter offline', description: { type: 'doc', content: [p(text('S/N: AB1'))] }, created: '2025-01-09T23:30:00.000+0000' } });
    expect(item).toEqual({ key: 'MSD-1', summary: 'Inverter offline', text: 'Inverter offline\nS/N: AB1', created: '2025-01-09T23:30:00.000+0000' });
    expect(toWorkItem('MSD-2', {})).toEqual({ key: 'MSD-2', summary: '', text: '', created: null });
  });
});
