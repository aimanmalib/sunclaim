# 0030: Live Rovo clips replace the four stills; the agent picker is cut out of r3

- Status: accepted
- Date: 2026-12-20
- Refines: 0029

## Context
The delegate's recordings arrived (r1 route MSD-35, r2 missing evidence MSD-38, r3 assign MSD-36) and pass
`node scripts/semak-rakaman.mjs`. Two things in them differ from the plan in ADR 0029:

- In r3, 3.8–10.0 s of the recording (the first part the delegate marked) shows Jira's **Select an agent** menu
  open. The menu lists other apps on the site and a third-party product name. The film must not show third-party
  trademarks or other apps.
- r3 stops at Rovo's **Please review** card with the pointer on **Confirm selected**. The button is not pressed and
  no comment is written in the recording. The still it replaces, `11-comment.png`, shows the same review card, so the
  previous film did not show a written comment either.

## Decision
- A clip in `video/clips.json` may carry `buang` windows (`dari`, `hingga`, `sebab`, seconds in the recording). The
  checker and `--potong` remove them from the marked parts before timing and cutting, and refuse a clip with nothing
  left. r3 has one window: 3.8–10.0 s, when the picker is open.
- The slots stay as in ADR 0029: r1 67.5–72.6 s, r2 72.6–77.5 s, r3 77.5–86.4 s. Without the picker, r3 keeps 9.1 s
  for an 8.9 s slot, so it plays at almost real speed: the agent's reply in Agent sessions, the person typing "yes",
  and the review card with "Confirmed by the person: true".
- `video/index.tmpl` plays the cut clips as top-level `<video>` elements placed over the browser frame's screen.
  Hyperframes refuses a timed `<video>` inside a timed scene (`video_nested_in_timed_element`), because the two
  timings disagree. r1 and r2 follow each other with a hard cut, since both are answers in the same chat.
- The cut clips (`video/assets/clips/r1|r2|r3.mp4`) are committed so the film renders from a clone. The stills 08–11
  stay in the repository for the gallery and the rollback.

## Why
- Cutting the picker loses only the moment the agent is chosen. The scene heading and the reply ("Sunclaim has
  finished") still say who decides. Masking the menu would alter the product's screen.
- The narration over r3 says the decision is written "only after a person says yes". The review card is that
  gate, shown live. No button is pressed in the film that was not pressed in the recording.

## Rollback
Restore the four `<img>` elements in `video/index.tmpl` and re-render. The film `6402f99d` (stills only) is still a
valid upload.
