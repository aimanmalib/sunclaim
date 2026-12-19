# 0023: Final demo film — remote render, the MP4 outside git, captions from the burned-in clips

- Status: accepted
- Date: 2026-12-19
- Refines: 0019, 0020

## Decision
- The film is rendered from the eleven production captures (`video/assets/shots/`, committed unedited) by the video engine's
  Hyperframes step on a remote build machine, not on the shared host: the engine writes `video/index.html`
  (`pakej video bina --semak-sahaja`, which also runs `hyperframes check`), the page, its assets and the voice files go to the
  remote machine, `hyperframes render` returns `mentah.mp4`, and `pakej video akhir` normalises loudness on the host (video
  stream copied, audio only).
- `video/demo.mp4` (about 19 MB) is not committed. `video/JANA.json` records its SHA-256, duration, loudness and peak, so the
  file that is uploaded can be checked against the commit.
- `video/demo.srt` is built by `scripts/sari-kata.mjs` from the caption clips in `video/index.html`, the same groups the film
  burns in. When the engine holds a short group past the start of the next one, the SRT cue ends where the next begins.
  A test checks that the SRT carries every captioned narration word of `video/skrip.json` in order.

## Why
- Rendering 3 084 frames in a browser is heavy; the host is shared with live sites.
- A binary that changes with every re-render does not belong in history; the hash is enough to tie the upload to the source.
- Captions written separately could drift from the picture; built from the same clips they cannot.

## Rollback
- Commit the MP4 (remove `video/demo.mp4` from `.gitignore`), or delete `video/demo.srt` and upload without captions.
