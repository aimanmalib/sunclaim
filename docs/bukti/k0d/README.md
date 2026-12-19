# K0d: the Copy button in the draft dialog appeared about 12 s late

## What the site showed (before)
Delegate item `k-69c05423`, production install on one-atlas-asus, 19 Dec 2026 (`docs/bukti/teras/`, K0 record): the
Copy frame was first 4 px high with no button, and the button appeared about 12 s after the dialog opened (frame
752 × 36). Copy then worked: the pasted text was the dialog text, same sha256.

## Cause, read from the code and the docs
- 4 px is the frame's own content with the button hidden (`.row` padding 2 + 2 px). So the frame page and its script
  had loaded; it was waiting.
- The old frame kept the button hidden until the panel's text arrived over the Events API, and asked for it once.
- The Forge Events page says only that `emit()` invokes callbacks of subscribers; it says nothing about keeping events
  for listeners that subscribe later. A lost first ask left the button hidden until something else made the panel send
  again.
- Bundle size is not the cause: 97 753 bytes before, 137 705 after (the frame now carries the locale files), one static
  file from the Forge CDN.

## Local measurement (`lokal.json`)
`node scripts/ukur-copy-frame.mjs <before.js> <after.js>` loads `resources/copy-frame/index.html` in Chromium and WebKit
with a stand-in bridge (`scripts/ukur-copy-frame/stub.js`): subscribe 100 ms, panel answers 300 ms after an ask. Two
cases: the panel listens at once, and the panel listens only from 3 s (earlier asks are lost). Times are ms from page
start; `null` = not within 15 s.

| Bundle | Browser | Case | Button | Text | Asks |
|---|---|---|---|---|---|
| before | Chromium | panel answers at once | 913 | 913 | 1 |
| before | Chromium | first ask lost | null | null | 1 |
| after | Chromium | panel answers at once | 462 | 799 | 1 |
| after | Chromium | first ask lost | 324 | 3 699 | 7 |
| before | WebKit | panel answers at once | 892 | 892 | 1 |
| before | WebKit | first ask lost | null | null | 1 |
| after | WebKit | panel answers at once | 1 705 | 2 090 | 1 |
| after | WebKit | first ask lost | 617 | 3 418 | 6 |

Button times include loading the file, so single runs vary (WebKit's first page is a cold start). What the table shows:
the old frame never shows the button when the first ask is lost; the new frame shows it as soon as its script runs and
gets the text within one ask interval (500 ms, `config/copy-frame.json`) after the panel listens.

## Site measurement (after)
The frame writes `data-timing` on its `<body>` (ms from frame start to `button`, `subscribed`, `text`). Delegate item
recorded for the production install after deploy: open the draft dialog, note the time to the button and read
`data-timing`.
