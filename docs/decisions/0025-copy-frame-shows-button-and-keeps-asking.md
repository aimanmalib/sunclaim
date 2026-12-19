# 0025: The Copy frame shows its button at once and keeps asking for the text

- Status: accepted
- Date: 2026-12-19
- Refines: 0021

## Measurement
On the production install (delegate item `k-69c05423`) the Copy button appeared about 12 s after the draft dialog
opened; before that the frame was 4 px high with no button. The frame's script had loaded (4 px is its content with the
button hidden). It hid the button until the panel's text arrived and asked for the text once. The Forge Events
documentation does not say that events reach listeners that subscribe later. Local runs with a stand-in bridge
(`docs/bukti/k0d/`) show the old frame never shows the button when its one ask is lost.

## Decision
- The frame shows **Copy** as soon as its script runs. Labels come from `locales/*.json` through `messagesFor`, first
  for the browser language, then for the Jira locale from `view.getContext()`; the panel's labels win once they arrive.
- After subscribing, the frame asks for the text at once and then every `askEveryMs` until it arrives, at most
  `askTimes` asks (`config/copy-frame.json`, helpers in `src/copy-frame/handshake.ts`).
- A press before the text arrives asks again and waits up to `waitOnPressMs`; no text by then shows the existing
  "Could not copy. Select the text and copy it." message.
- The frame records `data-timing` on its body (ms to button, subscribed, text) so a site run can measure it.

## Undo
`bash scripts/forge-undur.sh production` (and `development`) returns to the previous deploy; in code, revert this
record's commit. Nothing is stored.
