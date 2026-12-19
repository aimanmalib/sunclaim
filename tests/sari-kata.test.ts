// Demo film captions: the SRT is built from the caption clips the film burns in, and the committed video/demo.srt
// carries every captioned word of the narration (video/skrip.json) in order, with rising, non-overlapping times.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { captions, srt, srtTime } from '../scripts/sari-kata.mjs';

const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);

describe('demo film captions', () => {
  it('formats SRT times', () => {
    expect(srtTime(0.35)).toBe('00:00:00,350');
    expect(srtTime(94.65)).toBe('00:01:34,650');
    expect(srtTime(3723.4)).toBe('01:02:03,400');
  });

  it('reads caption clips only, in time order, entities decoded, an overlong cue cut at the next start', () => {
    const html = [
      '<div id="cap-b-0" class="clip cap" data-start="2.50" data-duration="1.00" data-track-index="30"><span>second &amp; last</span></div>',
      '<div id="s-x" class="clip scene" data-start="0" data-duration="9"><div class="label">not a caption</div></div>',
      '<div id="cap-a-0" class="clip cap" data-start="0.40" data-duration="2.30" data-track-index="30"><span>It&#39;s first</span></div>',
    ].join('\n');
    expect(captions(html)).toEqual([
      { start: 0.4, end: 2.5, text: "It's first" },
      { start: 2.5, end: 3.5, text: 'second & last' },
    ]);
    expect(srt(html)).toBe('1\n00:00:00,400 --> 00:00:02,500\nIt\'s first\n\n2\n00:00:02,500 --> 00:00:03,500\nsecond & last\n');
  });

  it('the committed demo.srt carries the whole narration in order', () => {
    const file = readFileSync('video/demo.srt', 'utf8').trim();
    const cues = file.split(/\n\n/).map((block) => {
      const [n, time, ...text] = block.split('\n');
      const [a, b] = (time ?? '').split(' --> ');
      return { n: Number(n), a: a ?? '', b: b ?? '', text: text.join(' ') };
    });
    cues.forEach((c, i) => {
      expect(c.n).toBe(i + 1);
      expect(c.a < c.b).toBe(true);
      if (i > 0) expect(cues[i - 1]!.b <= c.a).toBe(true);
    });
    // Lines in filem.json sari.tanpa are shown as a title card, not as a caption.
    const script = JSON.parse(readFileSync('video/skrip.json', 'utf8')) as { baris: { id: string; sari: string }[] };
    const film = JSON.parse(readFileSync('video/filem.json', 'utf8')) as { sari?: { tanpa?: string[] } };
    const spoken = script.baris.filter((b) => !(film.sari?.tanpa ?? []).includes(b.id));
    expect(words(cues.map((c) => c.text).join(' '))).toEqual(words(spoken.map((b) => b.sari).join(' ')));
  });
});
