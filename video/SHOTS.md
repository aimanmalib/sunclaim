# Video shots (J3)

The film follows `video/skrip.json` (narration) and `video/filem.json` (timing, about 103 s; starts come from the measured
voice lines). Every product picture is a real capture inside Jira on the build site
`one-atlas-asus.atlassian.net`, taken from the **production** install of Sunclaim with the one-click sample loaded. Scenes
without a product picture are type only: no drawn diagrams of the product, no third-party logos, no real manufacturer names.

Shots 08–11 are replaced in the film by live screen recordings of the production agent (`video/assets/clips/r1|r2|r3.mp4`, cut by `node scripts/semak-rakaman.mjs <folder> --potong` from the delegate's recordings; `video/CLIPS.md`, ADR 0029, ADR 0030). The open agent picker in r3 is cut out: it names other apps. The stills stay for the gallery and the rollback.

## Running order

| Scene | Starts at (s) | What it shows | Picture | Source |
|---|---|---|---|---|
| buka | 0 | The R4 fault report: "Output down by about a third since October", panels, inverter or roof wiring | type | `config/sample-data.json` R4 |
| masalah | 6.9 | Three possible payers: panel maker, inverter maker, installer workmanship | type | `docs/ROUTING.md` |
| panel | 15.2 | R1 work item in Jira with the Sunclaim panel: **Manufacturer claim**, why, still needed | `01-panel-r1.png` | production capture |
| sebab | 29.0 | R4 panel: **Needs information**, then the cause set to *product*: **Manufacturer claim** | `02-r4-needs.png` → `03-r4-product.png` | production capture |
| tamat | 39.3 | R5 panel: **Out of warranty**, reasons with the end dates | `04-r5.png` | production capture |
| draf | 48.2 | R1 with one evidence item ticked, then the **Draft claim pack** dialog | `05-r1-evidence.png` → `06-draft.png` | production capture |
| admin | 56.7 | Settings → Apps → Sunclaim, **Warranty terms** tab with the "sample terms" notice | `07-admin-terms.png` | production capture |
| rovo | 67.5 | Rovo chat with the Sunclaim agent answering "Whose warranty covers R1?" and the R4 evidence question | `08-rovo-r1.png`, `09-rovo-r4.png` → live clips r1, r2 | production recording |
| rekod | 77.5 | R2 assigned to Sunclaim (session «Only visible to you»); after "yes", the Rovo «Please review» card for the write | `10-assigned.png` → `11-comment.png` → live clip r3 | production recording |
| forge | 86.4 | Forge modules: panel, admin page, Rovo agent with five actions, Forge storage, no outbound calls | type | `manifest.yml` |
| tutup | 96.2 | Name, line, address | type | — |

If a capture does not arrive, or shows something other than the words listed below, the scene is cut or rewritten; the film
never shows a decision the installed app did not produce. Captures from the development app (the earlier evidence in
`docs/bukti/`) are not used in the film.

## Captures received (2026-12-19, butir k-f16bfe84)

All eleven arrived from the production app, 1920 × 1080, unedited, and are in `video/assets/shots/`. Where the screen
said something other than the words wanted above, the film uses what the screen said:

- `01-panel-r1.png`: the R1 panel has no «Still needed» box (nothing is missing for a decision); its evidence list is
  titled «Evidence for this claim», «0 of 4 attached». The narration says "the evidence still needed", which the list shows.
- `06-draft.png`: «Review and edit before sending» is at the end of the Message box and only shows after scrolling it; the
  film keeps the top of the draft. The dialog's own line «Sunclaim drafts the claim. A person reviews and sends it.» is in view.
- `09-rovo-r4.png`: the agent lists the missing fault cause without the words «Needs information».
- `11-comment.png`: the «Please review» card; Confirm was not pressed, so no comment was written (ADR 0022).

The film was rendered from these captures (`video/demo.mp4`, not committed; its SHA-256 and measurements are in
`video/JANA.json`). Captions: `video/demo.srt`, built by `node scripts/sari-kata.mjs` from the caption clips the film burns in.

## Wanted captures (butir wakil)

Rules for every capture:

- PNG of the whole page area, exactly 1920 × 1080, browser zoom 125 %, light theme, Jira language **English**.
- `one-atlas-asus.atlassian.net`, the **production** app: the panel, admin page and agent named «Sunclaim» with no
  «DEVELOPMENT» or «DEV» label. Both installs are on the site; if only the development one is offered somewhere, capture it
  anyway and write that down. Two agents named Sunclaim (Jira) appear when both installs are on the site: production =
  purple icon; the development agent answers production sample keys with Needs information.
- Start after the development app's sample has been removed (butir E5h(b) ends with **Remove sample**). Then, in the
  production app: **Settings → Apps → Sunclaim → Sample data**, choose project MSD, press **Load sample**, and write the five
  work item keys into `catatan.txt` next to R1–R5.
- Collapse the left sidebar first. No open menu, notification or tooltip except the one the shot asks for. No e-mail address,
  avatar photo or personal name in view (close the details column or scroll if one shows).
- Never edit a picture. If the screen says something other than the words below, capture it as it is and write down what it says.
- Beside the pictures, `catatan.txt`: one line per file with file name, UTC time and what the screen showed.
- At the end, leave the sample loaded (the film may need a retake); a later butir removes it.

Save to `~/hackathon/entri/2026-codegeist-2026/bukti/sunclaim-syot/`.

### `01-panel-r1.png`

Open R1 «Battery will not hold a charge overnight», open the Sunclaim panel. The title, the decision and the start of the
«Still needed» list in view.

Must be readable: «Manufacturer claim» · «VT-10-0045» · «Still needed»

### `02-r4-needs.png`

Open R4 «Output down by about a third since October», Sunclaim panel, scroll so the decision and «Fault cause» are both in view.

Must be readable: «Needs information» · «Fault cause»

### `03-r4-product.png`

On R4, set **Fault cause** to «Product fault» and wait for the panel to update.

Must be readable: «Manufacturer claim» · «AR-24-0101»

### `04-r5.png`

Open R5 «Panel string disconnected, mounting clamp worked loose», Sunclaim panel, scroll to «Why».

Must be readable: «Out of warranty» · «Why» · two end dates

### `05-r1-evidence.png`

On R1, tick «Photo of the serial number label» in «Evidence for this claim».

Must be readable: «1 of 4 attached»

### `06-draft.png`

On R1, press **Draft claim pack**; capture the open dialog, top of the draft in view.

Must be readable: «Warranty claim» · «VT-10-0045» · «Review and edit before sending» (scroll the dialog if needed; say which)

### `07-admin-terms.png`

**Settings → Apps → Sunclaim**, tab **Warranty terms**, top of the page.

Must be readable: «You are using the sample terms» · «Installer workmanship warranty» · «Manufacturer product warranty»

### `08-rovo-r1.png`

Rovo chat, agent **Sunclaim**, ask: «Whose warranty covers <R1 key>?» Capture after the full answer.

Must be readable: the R1 key · «Manufacturer claim»

### `09-rovo-r4.png`

Same chat, ask: «What evidence is missing before we can claim <R4 key>?»

Must be readable: the R4 key · «Needs information» or the list of what is missing

### `10-assigned.png`

Open R2 «Water inside the DC isolator after heavy rain», assign it to **Sunclaim**, capture the agent's reply (in the work
item or the chat it opens).

Must be readable: «Installer workmanship»

### `11-comment.png`

When the agent asks to record the decision, answer «yes» in «Tell Sunclaim what to do…»; Rovo opens a «Please review»
card for the write. Capture the card; do not press Confirm. No comment exists until a person presses **Confirm selected**
(or **Draft comment** in the session), measured 2026-12-19 (ADR 0022).

Must be readable: «Please review» · «Record the warranty decision on the work item»

If assigning to Sunclaim is not offered on R2, skip shots 10 and 11 and write down what the assignee list showed.
