// Live Rovo screen recordings for the demo film (JG10): video/clips.json is the list; this script
//   --doc [video/CLIPS.md]        writes the delegate's instructions from it,
//   <folder>                      checks a delivered folder (ffprobe) and exits 1 on any problem,
//   <folder> --potong [out]       checks, then cuts every clip to its film slot (ffmpeg) into keluar.folder.
// The checks and the cut plan are pure functions over ffprobe JSON, so the tests need neither tool.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const round = (n) => Math.round(n * 100) / 100;

/** Seconds a clip has in the film. */
export function slotSeconds(clip) {
  return round(clip.slot.tamat - clip.slot.mula);
}

/** "30000/1001" → 29.97; "0/0" or junk → 0. */
export function rate(text) {
  const [a, b = '1'] = String(text ?? '').split('/');
  const n = Number(a) / Number(b);
  return Number.isFinite(n) ? n : 0;
}

/** catatan.txt → { [file]: { line, parts: [[from, to], …] | null, error } }. */
export function parseNotes(text, files) {
  const out = {};
  for (const raw of String(text ?? '').split('\n')) {
    const line = raw.trim();
    const file = files.find((f) => line.startsWith(f));
    if (!file) continue;
    const m = line.match(/bahagian=([\d.,\s-]+)/);
    let parts = null;
    let error = '';
    if (m) {
      const pieces = m[1].split(',').map((p) => p.trim()).filter(Boolean);
      const read = pieces.map((p) => p.match(/^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)$/));
      if (!pieces.length || read.some((r) => !r)) error = `bahagian= not read: «${m[1].trim()}»`;
      else parts = read.map((r) => [Number(r[1]), Number(r[2])]);
    }
    out[file] = { line, parts, error };
  }
  return out;
}

/** Problems with one clip, given its ffprobe JSON (or null when the file is missing) and its catatan entry. */
export function checkClip(spec, clip, probe, note) {
  const r = spec.rakam;
  const p = [];
  if (!probe) return [`${clip.fail}: missing`];
  const video = (probe.streams ?? []).filter((s) => s.codec_type === 'video');
  const audio = (probe.streams ?? []).filter((s) => s.codec_type === 'audio');
  if (video.length !== 1) return [`${clip.fail}: ${video.length} video streams, want 1`];
  const v = video[0];
  if (v.width !== r.lebar || v.height !== r.tinggi) p.push(`${clip.fail}: ${v.width} × ${v.height}, want ${r.lebar} × ${r.tinggi}`);
  const fps = rate(v.avg_frame_rate) || rate(v.r_frame_rate);
  if (fps < r.fps_min || fps > r.fps_maks) p.push(`${clip.fail}: ${round(fps)} fps, want ${r.fps_min} to ${r.fps_maks}`);
  if (!r.bunyi && audio.length) p.push(`${clip.fail}: has a sound track, want none`);
  const length = Number(probe.format?.duration ?? v.duration ?? 0);
  if (!(length >= r.saat_min && length <= r.saat_maks)) p.push(`${clip.fail}: ${round(length)} s long, want ${r.saat_min} to ${r.saat_maks}`);
  if (!note) {
    p.push(`${clip.fail}: no line in catatan.txt`);
    return p;
  }
  if (note.error) return [...p, `${clip.fail}: ${note.error}`];
  const marked = note.parts ?? [[0, length]];
  let last = 0;
  for (const [from, to] of marked) {
    if (!(from >= last && to > from && to <= length + 0.05)) {
      p.push(`${clip.fail}: bahagian ${from}-${to} is out of order or outside the ${round(length)} s recording`);
      break;
    }
    last = to;
  }
  const parts = withoutCuts(marked, clip.buang);
  if (!parts.length) return [...p, `${clip.fail}: nothing left once the buang windows are cut`];
  const kept = keptSeconds(parts);
  const slot = slotSeconds(clip);
  if (kept > slot * spec.laju_maks) p.push(`${clip.fail}: keeps ${round(kept)} s for a ${slot} s slot (more than ${spec.laju_maks}× speed); mark shorter bahagian=`);
  if (kept < slot * spec.pendek_min) p.push(`${clip.fail}: keeps ${round(kept)} s for a ${slot} s slot; record longer`);
  return p;
}

/** The kept parts minus the clip's `buang` windows (parts of a recording the film must not show, e.g. a menu that
 * names other apps). Each window is removed from every part it overlaps; pieces shorter than 0.05 s are dropped. */
export function withoutCuts(parts, buang = []) {
  let out = parts.map(([a, b]) => [a, b]);
  for (const { dari, hingga } of buang) {
    out = out.flatMap(([a, b]) => {
      if (hingga <= a || dari >= b) return [[a, b]];
      return [[a, Math.min(b, dari)], [Math.max(a, hingga), b]].filter(([x, y]) => y - x >= 0.05);
    });
  }
  return out;
}

export function keptSeconds(parts) {
  return round(parts.reduce((s, [a, b]) => s + (b - a), 0));
}

/** Every problem with a delivered folder: per clip, then the total kept time. */
export function checkFolder(spec, probes, notesText) {
  const notes = parseNotes(notesText, spec.klip.map((c) => c.fail));
  const problems = [];
  if (notesText == null) problems.push('catatan.txt: missing');
  let total = 0;
  for (const clip of spec.klip) {
    const probe = probes[clip.fail] ?? null;
    problems.push(...checkClip(spec, clip, probe, notes[clip.fail]));
    if (probe) total += keptSeconds(withoutCuts(notes[clip.fail]?.parts ?? [[0, Number(probe.format?.duration ?? 0)]], clip.buang));
  }
  const { min, maks } = spec.simpan_saat;
  if (problems.length === 0 && (total < min || total > maks)) problems.push(`kept ${round(total)} s in all, want ${min} to ${maks}`);
  return problems;
}

/** ffmpeg arguments that keep the marked parts, speed them up to fit the slot (never slow them), hold the last frame
 * when shorter, and write a silent H.264 file of exactly the slot length. */
export function cutArgs(spec, clip, parts, input, output) {
  const slot = slotSeconds(clip);
  const speed = Math.max(1, keptSeconds(parts) / slot);
  const { lebar, tinggi } = spec.rakam;
  const trims = parts.map(([a, b], i) => `[0:v]trim=start=${a}:end=${b},setpts=PTS-STARTPTS[p${i}]`);
  const joined = parts.map((_, i) => `[p${i}]`).join('') + `concat=n=${parts.length}:v=1:a=0[j]`;
  const tail = `[j]setpts=(PTS-STARTPTS)/${round(speed)},fps=${spec.keluar.fps},scale=${lebar}:${tinggi},tpad=stop_mode=clone:stop_duration=${slot}[v]`;
  return [
    '-y', '-v', 'error', '-i', input,
    '-filter_complex', [...trims, joined, tail].join(';'),
    '-map', '[v]', '-an', '-t', String(slot),
    '-c:v', 'libx264', '-crf', String(spec.keluar.crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    output,
  ];
}

/** video/CLIPS.md, the delegate's instructions. */
export function clipsDoc(spec) {
  const r = spec.rakam;
  const rows = spec.klip.map((c) => `| \`${c.fail}\` | ${c.tajuk} | ${c.slot.mula}–${c.slot.tamat} s (${slotSeconds(c)} s) | ${c.ganti.map((g) => `\`${g}\``).join(', ')} |`);
  const clips = spec.klip.map((c) => [
    `### \`${c.fail}\``,
    '',
    ...c.langkah.map((s, i) => `${i + 1}. ${s}`),
    '',
    `Must be readable: ${c.mesti_kelihatan.map((w) => `«${w}»`).join(' · ')}`,
    ...(c.buang ?? []).map((b) => `\nCut from the film: ${b.dari}–${b.hingga} s of the recording (${b.sebab}).`),
  ].join('\n'));
  return [
    '# Live Rovo recordings (JG10)',
    '',
    '<!-- Generated from video/clips.json by `node scripts/semak-rakaman.mjs --doc`; edit the JSON, not this file. -->',
    '',
    `Screen recordings of the Sunclaim agent on \`${spec.tapak}\` (the **${spec.app}** app) replace still pictures in the`,
    'demo film. Each clip is cut to its slot; a longer recording is sped up to at most',
    `${spec.laju_maks}× and never slowed down. Together the kept parts last ${spec.simpan_saat.min} to ${spec.simpan_saat.maks} s.`,
    '',
    '| Clip | What it shows | Film slot | Replaces |',
    '|---|---|---|---|',
    ...rows,
    '',
    '## Rules for every clip',
    '',
    ...spec.aturan.map((a) => `- ${a}`),
    `- Each recording lasts ${r.saat_min} to ${r.saat_maks} s.`,
    '',
    '## Clips',
    '',
    clips.join('\n\n'),
    '',
    '## Notes file',
    '',
    spec.catatan,
    '',
    '## Check and cut',
    '',
    '```',
    'node scripts/semak-rakaman.mjs <folder>            # exit 0 = every clip fits',
    `node scripts/semak-rakaman.mjs <folder> --potong   # writes ${spec.keluar.folder}/<id>.mp4`,
    '```',
    '',
  ].join('\n');
}

function probeFile(path) {
  if (!existsSync(path)) return null;
  const out = execFileSync('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_streams', '-show_format', path], { encoding: 'utf8' });
  return JSON.parse(out);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  const spec = JSON.parse(readFileSync('video/clips.json', 'utf8'));
  if (args[0] === '--doc') {
    const dest = args[1] ?? 'video/CLIPS.md';
    writeFileSync(dest, clipsDoc(spec));
    console.log(`${dest}: ${spec.klip.length} clips`);
  } else if (args[0]) {
    const folder = args[0];
    const notesPath = join(folder, 'catatan.txt');
    const notesText = existsSync(notesPath) ? readFileSync(notesPath, 'utf8') : null;
    const probes = Object.fromEntries(spec.klip.map((c) => [c.fail, probeFile(join(folder, c.fail))]));
    const problems = checkFolder(spec, probes, notesText);
    for (const line of problems) console.log(`✗ ${line}`);
    if (problems.length) process.exit(1);
    console.log(`✓ ${spec.klip.length} clips fit their slots`);
    if (args.includes('--potong')) {
      const i = args.indexOf('--potong');
      const outDir = args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : spec.keluar.folder;
      mkdirSync(outDir, { recursive: true });
      const notes = parseNotes(notesText, spec.klip.map((c) => c.fail));
      for (const clip of spec.klip) {
        const parts = withoutCuts(notes[clip.fail]?.parts ?? [[0, Number(probes[clip.fail].format.duration)]], clip.buang);
        const output = join(outDir, `${clip.id}.mp4`);
        execFileSync('ffmpeg', cutArgs(spec, clip, parts, join(folder, clip.fail), output), { stdio: 'inherit' });
        console.log(`${output}: ${slotSeconds(clip)} s`);
      }
    }
  } else {
    console.error('usage: node scripts/semak-rakaman.mjs --doc [dest] | <folder> [--potong [out]]');
    process.exit(2);
  }
}
