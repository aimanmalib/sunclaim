# 0019: Demo film order, production captures only

- Status: accepted
- Date: 2026-12-18

## Decision
- The demo film is built with the judge-package video engine (`pakej video init|suara|bina|akhir`) from
  `video/skrip.json` (narration), `video/filem.json` (timing) and `video/index.tmpl` (scenes). The voice lines were
  generated and measured first, so the film runs about 103 s, inside the 90 to 120 s target.
- Running order: the problem (a fault report with three possible payers) → the panel on R1 (Manufacturer claim) → R4 asks
  for the cause, then routes to the panel maker → R5 out of warranty with the dates → evidence and the draft claim pack →
  the admin terms with the "sample terms" notice → the Rovo agent → assigning a report and the confirmed comment →
  the Forge modules → name and address.
- Every product picture is a capture of the **production** install on the build site with the one-click sample loaded
  (`video/SHOTS.md` lists each file and the words it must show). Development-app evidence in `docs/bukti/` is not used.
- A scene whose capture does not arrive, or does not show the listed words, is cut or rewritten; the film never shows a
  decision the installed app did not produce.

## Why
- The production install is the one judges get, so the film shows the same app they install.
- Showing four different decisions plus the agent answers the rule that the app must work as the video shows it.

## Rollback
- Scenes are data: drop a line from `skrip.json` and `filem.json` and remove its scene block from `index.tmpl`.
