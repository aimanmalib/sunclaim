# 0029: Live Rovo recordings are cut to the film's slots, sped up at most 3×, never slowed

- Status: accepted
- Date: 2026-12-19

## Context
The demo film shows the Rovo agent as four still captures (`08-rovo-r1.png` … `11-comment.png`) in two scenes that
last 10.0 s and 8.9 s (`video/index.tmpl`). A screen recording shows more: the question typed, the answer arriving,
and a person pressing **Confirm selected** before the comment exists (ADR 0022). An agent answer takes longer than its
slot, and the assign flow has waiting time between the reply, the review card and the comment. The narration and its
timing are fixed (`video/filem.json`), so the clips have to fit the slots, not the other way round.

## Decision
- `video/clips.json` lists three clips (r1 route R1, r2 missing evidence for R4, r3 assign R2 → person confirms →
  comment), each with the film slot of the pictures it replaces. A test keeps the slots equal to the scene and
  cross-over times in `video/index.tmpl`.
- The delegate records each clip once and marks the parts to keep in `catatan.txt` (`bahagian=<from>-<to>,…`). Waiting
  time is cut there, never edited inside the picture.
- `node scripts/semak-rakaman.mjs <folder>` checks the delivered folder with ffprobe: 1920 × 1080, 24–60 fps, no sound,
  a notes line per clip, parts in order inside the recording, kept time per clip between 0.5× and 3× its slot, 20–45 s
  kept in all. `--potong` cuts each clip to exactly its slot: parts joined, sped up when longer (never slowed), last
  frame held when shorter, silent H.264 at 30 fps.
- `video/CLIPS.md` (the delegate's instructions) is generated from the JSON and a test keeps it equal.

## Consequences
- A clip that needs more than 3× speed is refused; the delegate marks shorter parts instead of the film racing.
- The still captures stay in the repository; if the clips do not arrive in time the film is not re-rendered (JG10b).
- Checks and the cut plan are pure functions over ffprobe JSON, so CI needs neither ffprobe nor ffmpeg.
