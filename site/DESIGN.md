# DESIGN

Read this before writing a screen. It is the contract the code follows; `npm test` and `tests/e2e` enforce the parts
that can be measured.

## What the site is right now

The full site, public since `publicAt` (22 December 2026, 04:00 GMT+8), the decision page at
`/try` and the judge guide at `/judges`. The home address has two pages, chosen per request by
`lib/launch.ts`:

- **Holding page** (`components/sunclaim/holding.tsx`) before `kit.config.json` → `publicAt`. It says who the app is
  for and when it opens, shows the drawing, and four plain sections (launch date, Forge, who it is for, source and
  licence). No product detail and no buttons. `noindex`; share previews still work (`robots.txt` only hides `/share-card`).
- **Full site** (`components/sunclaim/full.tsx`) from `publicAt` on, for everyone, indexable. Before that, only for a
  browser that opened `/?preview=<token>` once (token in `deploy/preview.token`, 0600, ignored by git; the cookie holds
  its SHA-256, never the token). The preview stays `noindex`.

Going public is the clock, not a deploy. Tests inject the clock with `KIT_NOW`; nothing else sets it.

## The first screen (full site)

1. **A status chip** (`hero.status`).
2. **The question the product answers**, as the headline: "Whose warranty is this fault?" (`hero.title`).
3. **What it is, for whom** (`hero.lead`), then the honest line: a person always sends the claim.
4. **The drawing** (`components/sunclaim/rooftop.tsx`): a low sun over a rooftop array, one panel cracked. It is the
   entry's own world and mirrors the mark (sun over a panel). Drawn in SVG from tokens, no stock image.
5. **One button** to `/try` (`hero.try`), the page's only filled one.
6. **The four answers** (`data/site.json` → `outcomes`, labels in `messages/*.json` → `outcome.*`), the same four the
   engine returns. One accent dot walks through them: the answer depends on the fault.

On a laptop the text sits left and the drawing with the answers right; on a phone they stack in that order. The
holding page uses the same frame with its own chip, headline and lead and without the answers.

## Sections under the first screen

`components/sunclaim/facts.tsx`: one ruled row per section, `h2` left and text right on a laptop, stacked on a phone.
The same ink rules as the four answers; no cards. Holding: launch, Forge, who, source. Full: how it works (the three
steps from report to draft), for judges (try your own installation), Forge, who, source.

## The judge guide (`/judges`)

A page to read and follow, so it stays quiet: headline, one line of purpose, the guide's introduction, then the same ruled
rows as the home page, one per step. Beside the headline: the real panel on sample report R4 (`public/guide/panel-r4.webp`,
cut from `docs/gallery/03-product-fault-chosen.png`) and the list of steps. The words come from `docs/JUDGES.md` through
`scripts/jana-panduan.mjs` and stay in English; the headline, the caption and the note about the language are in
`messages/*.json`. The decision table becomes one labelled list per report on a phone. The page opens with the full site:
before `publicAt` it answers 404 and the header has no link to it.

## The decision page (`/try`)

A page to use, so the controls come first: the five sample reports and the chosen report's text on the left; the fault
cause and the answer on the right (stacked in that order on a phone). It repeats the first screen's idea and makes it
real: the accent dot that walks through the four answers at home sits here on the one the engine returns. Under it, both
warranties are drawn from the install date on one scale, with the day of the report as a line through them; the bar of the
warranty that pays is the accent. Engine, sample data and app wording come from the repository through
`scripts/bina-enjin-laman.mjs` (`lib/try-engine.mjs`); only the page's own words are in `messages/*.json`. Nothing is
sent anywhere. Before `publicAt` it answers 404, like the guide.

## Tokens

Chain: `design/tokens.json` (measured taste values) + `kit.config.json` (identity) → `npm run tokens` →
`app/tokens.css` + `app/icon.svg` → Tailwind names in `app/globals.css`. Components hold no colour or size literal.

| Role | Tailwind name | Use |
|---|---|---|
| Page | `background` | page, gaps between panel cells |
| Ink | `foreground` | text, rules, panels, horizon |
| Accent | `primary` | the sun, the faulty panel outline, the answer dot. Never body text |
| Accent soft | `accent` | the faulty panel fill, text selection |
| Muted text | `muted-foreground` | the honest line and the footer (6.0:1) |

**Type.** Figtree for everything; Geist Mono only for data (none on the holding page). `text-7xl` headline · `text-3xl` section heading ·
`text-lg` lead · `text-base` body · `text-sm` chip and notes. Sentence case, no eyebrows, lines under ~70 characters.

**Space.** 8 px unit; `max-w-content` page width; `mt-section` before the footer.

## Motion

One moment: the answer dot (`.route-dot` in `app/globals.css`), opacity only. `prefers-reduced-motion` stops it and
leaves the first answer lit. No animated `filter: blur` or `backdrop-filter` anywhere (WebKit crashes); no glass header.

## Words

Every visible sentence lives in `messages/en.json` and `messages/ms.json` with the same keys. Plain, specific, no
impact figures and no real manufacturer names (see the repo's `docs/SOURCES.md` rule).

## Not on the site

The product in a device frame. The app runs inside Jira; `/try` runs its rules, not its screens. Apart from the one capture on `/judges`, the
captures are in the repository's `docs/gallery/` and in the demo video linked at the top of the page. If they are added to
the home page, they go under the first screen and replace nothing above.
