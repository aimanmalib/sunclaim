// Live Rovo recordings (JG10): video/clips.json is checked against the film it feeds, the delegate's instructions
// (video/CLIPS.md) are generated from it, and the folder checker and the cut plan work on ffprobe JSON fixtures.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  checkFolder, clipsDoc, cutArgs, parseNotes, rate, slotSeconds, withoutCuts, type Probe, type Spec,
} from '../scripts/semak-rakaman.mjs';

const spec: Spec = JSON.parse(readFileSync('video/clips.json', 'utf8'));
const tmpl = readFileSync('video/index.tmpl', 'utf8');

const probe = (o: { w?: number; h?: number; fps?: string; s?: number; audio?: boolean } = {}): Probe => ({
  streams: [
    { codec_type: 'video', width: o.w ?? 1920, height: o.h ?? 1080, avg_frame_rate: o.fps ?? '30/1' },
    ...(o.audio ? [{ codec_type: 'audio' }] : []),
  ],
  format: { duration: String(o.s ?? 12) },
});
const goodProbes = () => ({ 'r1-rovo-route.mp4': probe(), 'r2-rovo-evidence.mp4': probe(), 'r3-assign-confirm.mp4': probe({ s: 60 }) });
const goodNotes = [
  'r1-rovo-route.mp4 · 12:01 · bahagian=1-9 · answer «MSD-35 … Manufacturer claim»',
  'r2-rovo-evidence.mp4 · 12:03 · bahagian=0.5-8 · list of missing evidence for MSD-38',
  'r3-assign-confirm.mp4 · 12:06 · bahagian=10-14,30-35.5 · reply in Agent sessions, Please review, Confirm selected',
].join('\n');

/** Scene start + length, and the cross-over times, as index.tmpl writes them. */
function scene(id: string) {
  const m = tmpl.match(new RegExp(`id="s-${id}"[^>]*data-start="([\\d.]+)" data-duration="([\\d.]+)"`));
  if (!m) throw new Error(`scene ${id} not in index.tmpl`);
  return { start: Number(m[1]), end: Math.round((Number(m[1]) + Number(m[2])) * 100) / 100 };
}
/** The film element that plays a cut clip: its start and end in film seconds. */
function videoOf(id: string) {
  const m = tmpl.match(new RegExp(`<video [^>]*src="assets/clips/${id}\\.mp4" data-start="([\\d.]+)" data-duration="([\\d.]+)"[^>]*muted`));
  if (!m) throw new Error(`video ${id} not in index.tmpl`);
  return { mula: Number(m[1]), tamat: Math.round((Number(m[1]) + Number(m[2])) * 100) / 100 };
}

describe('live Rovo recordings', () => {
  it('slots are the film times of the clips that replace the pictures', () => {
    const rovo = scene('rovo');
    const rekod = scene('rekod');
    const byId = Object.fromEntries(spec.klip.map((c) => [c.id, c]));
    for (const c of spec.klip) expect(videoOf(c.id), c.id).toEqual(c.slot);
    expect(byId.r1?.slot.mula).toBe(rovo.start);
    expect(byId.r2?.slot).toEqual({ mula: byId.r1?.slot.tamat, tamat: rovo.end });
    expect(byId.r3?.slot).toEqual({ mula: rekod.start, tamat: rekod.end });
    for (const c of spec.klip) for (const g of c.ganti) expect(tmpl, g).not.toContain(`assets/shots/${g}`);
    expect(spec.klip.reduce((s, c) => s + slotSeconds(c), 0)).toBeLessThanOrEqual(spec.simpan_saat.min);
  });

  it('cuts the windows the film must not show out of the kept parts', () => {
    expect(withoutCuts([[3.8, 10], [19.8, 22.5]], [{ dari: 3.8, hingga: 10, sebab: 'x' }])).toEqual([[19.8, 22.5]]);
    expect(withoutCuts([[0, 10]], [{ dari: 4, hingga: 6, sebab: 'x' }])).toEqual([[0, 4], [6, 10]]);
    expect(withoutCuts([[0, 10]], [{ dari: 9.98, hingga: 12, sebab: 'x' }])).toEqual([[0, 9.98]]);
    expect(withoutCuts([[0, 10]])).toEqual([[0, 10]]);
    // The delegate's r3 marks open the agent picker (other apps, a third-party name) from 3.8 to 10.0 s: never in the film.
    const r3 = spec.klip.find((c) => c.id === 'r3')!;
    const marked: [number, number][] = [[3.8, 10], [19.8, 22.5], [26.8, 28.5], [39.8, 44.5]];
    const kept = withoutCuts(marked, r3.buang);
    expect(kept.some(([a, b]) => a < 10 && b > 3.8)).toBe(false);
    const p = { ...goodProbes(), 'r3-assign-confirm.mp4': probe({ s: 53 }) };
    const notes = goodNotes.replace('bahagian=10-14,30-35.5', 'bahagian=3.8-10.0');
    expect(checkFolder(spec, p, notes).join('\n')).toMatch(/r3-assign-confirm.mp4: nothing left once the buang windows are cut/);
  });

  it('records the production app on the build site, 1920 × 1080, silent', () => {
    expect(spec).toMatchObject({ tapak: 'one-atlas-asus.atlassian.net', app: 'production' });
    expect(spec.rakam).toMatchObject({ lebar: 1920, tinggi: 1080, fps_min: 24, fps_maks: 60, bunyi: false });
    expect(spec.simpan_saat).toEqual({ min: 20, maks: 45 });
    const r3 = spec.klip.find((c) => c.id === 'r3');
    expect(r3?.langkah.join(' ')).toMatch(/Confirm selected/);
  });

  it('the committed CLIPS.md is generated from clips.json', () => {
    expect(readFileSync('video/CLIPS.md', 'utf8')).toBe(clipsDoc(spec));
  });

  it('reads frame rates and catatan lines', () => {
    expect(rate('30000/1001')).toBeCloseTo(29.97, 2);
    expect(rate('0/0')).toBe(0);
    const notes = parseNotes(goodNotes, spec.klip.map((c) => c.fail));
    expect(notes['r3-assign-confirm.mp4']?.parts).toEqual([[10, 14], [30, 35.5]]);
    expect(parseNotes('r1-rovo-route.mp4 · 12:01 · answer', ['r1-rovo-route.mp4'])['r1-rovo-route.mp4']?.parts).toBeNull();
    expect(parseNotes('r1-rovo-route.mp4 · bahagian=3- · x', ['r1-rovo-route.mp4'])['r1-rovo-route.mp4']?.error).toMatch(/not read/);
  });

  it('a good folder passes', () => {
    expect(checkFolder(spec, goodProbes(), goodNotes)).toEqual([]);
  });

  it('names every kind of bad folder', () => {
    const bad = (change: (p: Record<string, Probe | null>) => void, notes: string | null = goodNotes) => {
      const p: Record<string, Probe | null> = goodProbes();
      change(p);
      return checkFolder(spec, p, notes).join('\n');
    };
    expect(bad((p) => { p['r1-rovo-route.mp4'] = null; })).toMatch(/r1-rovo-route.mp4: missing/);
    expect(bad((p) => { p['r1-rovo-route.mp4'] = probe({ w: 1280, h: 720 }); })).toMatch(/1280 × 720/);
    expect(bad((p) => { p['r2-rovo-evidence.mp4'] = probe({ fps: '15/1' }); })).toMatch(/15 fps/);
    expect(bad((p) => { p['r2-rovo-evidence.mp4'] = probe({ audio: true }); })).toMatch(/sound track/);
    expect(bad((p) => { p['r1-rovo-route.mp4'] = probe({ s: 2 }); })).toMatch(/2 s long/);
    expect(bad(() => {}, null)).toMatch(/catatan.txt: missing/);
    expect(bad(() => {}, goodNotes.replace(/^r2.*$/m, ''))).toMatch(/r2-rovo-evidence.mp4: no line in catatan/);
    expect(bad(() => {}, goodNotes.replace('bahagian=1-9', 'bahagian=1-30'))).toMatch(/outside the 12 s recording/);
    expect(bad(() => {}, goodNotes.replace('bahagian=10-14,30-35.5', 'bahagian=30-35,10-14'))).toMatch(/out of order/);
    expect(bad((p) => { p['r3-assign-confirm.mp4'] = probe({ s: 60 }); }, goodNotes.replace('bahagian=10-14,30-35.5', 'bahagian=10-40'))).toMatch(/more than 3× speed/);
    expect(bad(() => {}, goodNotes.replace('bahagian=1-9', 'bahagian=1-2'))).toMatch(/record longer/);
    expect(bad(() => {}, goodNotes.replace('bahagian=1-9', 'bahagian=1-4').replace('bahagian=0.5-8', 'bahagian=0.5-3').replace('30-35.5', '30-33'))).toMatch(/kept 12\.5 s in all/);
  });

  it('cuts to the slot length, speeds up long clips only, keeps no sound', () => {
    const r3 = spec.klip.find((c) => c.id === 'r3')!;
    const fast = cutArgs(spec, r3, [[0, 6], [30, 38.5]], 'in.mp4', 'out.mp4');
    const graph = fast[fast.indexOf('-filter_complex') + 1] ?? '';
    expect(graph).toContain('[0:v]trim=start=0:end=6');
    expect(graph).toContain('[0:v]trim=start=30:end=38.5');
    expect(graph).toContain('concat=n=2:v=1:a=0');
    expect(graph).toContain('setpts=(PTS-STARTPTS)/1.63');
    expect(fast).toContain('-an');
    expect(fast[fast.indexOf('-t') + 1]).toBe('8.9');
    const r1 = spec.klip.find((c) => c.id === 'r1')!;
    const slow = cutArgs(spec, r1, [[0, 3]], 'in.mp4', 'out.mp4');
    expect(slow[slow.indexOf('-filter_complex') + 1]).toContain('setpts=(PTS-STARTPTS)/1,');
  });
});
