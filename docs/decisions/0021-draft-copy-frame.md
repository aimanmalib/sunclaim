# 0021: The draft dialog copies through a small Custom UI frame

- Status: accepted
- Date: 2026-12-19
- Refines: 0016

## Context
The site run of the panel (delegate item `k-50d5b077`, `docs/bukti/teras/nota.md`) found that the draft dialog had no
way to copy the draft: `docs/JUDGES.md` said "Edit it and copy it", but the person had to select the text by hand. UI Kit
components cannot write to the clipboard; the UI Kit `Frame` component can show a Custom UI resource inside a UI Kit
module, and that resource runs as ordinary browser code.

## Decision
- The dialog shows one `<Frame resource="copy-frame" />` under the message. The resource (`resources/copy-frame/`) is
  static: `index.html`, `copy.css`, and `copy.js` bundled from `src/copy-frame/main.ts` with `@forge/bridge` by
  `scripts/bina-copy-frame.mjs`. `scripts/forge-deploy.sh` builds it before every deploy; the bundle is not committed.
- The panel sends the frame the subject and message **as the person edited them** (tracked with `onChange`) and the
  three labels from `locales/*.json` over the Events API. The frame asks again when it has loaded, because it can load
  after the first send. Both sides accept only a well-formed payload (`readPayload`).
- The button copies subject, blank line, message. It tries the Clipboard API, then the copy command, and says
  "Copied" or "Could not copy. Select the text and copy it." It never sends anything anywhere.
- No inline script or style, no other host, no `permissions.external` or `permissions.content` (tests check this),
  so the no-egress rule holds.
- `docs/JUDGES.md`: "Edit it, then press **Copy**; there is no send button."

## Alternatives
- No copy button, "select the text and copy it": kept as the fallback message inside the frame, and as the plan if the
  frame does not work on the site.
- A full Custom UI panel: a rewrite of the panel for one button.

## Undo
Remove the `Frame` line and the `copy-frame` resource, set the JUDGES sentence back to "select the text and copy it",
deploy. Nothing is stored by the frame.

## Measured
Unit tests (`tests/copy-frame.test.ts`) and the offline manifest check. On the site: delegate item recorded for the
production install (press Copy, paste into a note); until that arrives, the button is unmeasured on a real site.
