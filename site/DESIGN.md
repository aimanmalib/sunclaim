# DESIGN

Read this before writing a screen. It is the contract the code follows; `npm test` and `tests/e2e` enforce the parts
that can be measured.

## What the site is right now

A holding page. The app and its demo do not exist yet, so the page says what the product will do and that it is
coming, and nothing on it pretends to work. No buttons: there is nothing to try. It is `noindex` until the public
switch (`data/site.json` → `indexable`); share previews still work (`robots.txt` only hides `/share-card`).

## The first screen

1. **A status chip**: "Coming soon" (`hero.status`).
2. **The question the product answers**, as the headline: "Whose warranty is this fault?" (`hero.title`).
3. **What it is, for whom** (`hero.lead`), then the honest line: in development, a person always sends the claim.
4. **The drawing** (`components/sunclaim/rooftop.tsx`): a low sun over a rooftop array, one panel cracked. It is the
   entry's own world and mirrors the mark (sun over a panel). Drawn in SVG from tokens, no stock image.
5. **The four answers** (`data/site.json` → `outcomes`, labels in `messages/*.json` → `outcome.*`), the same four the
   engine returns. One accent dot walks through them: the answer depends on the fault.

On a laptop the text sits left and the drawing with the answers right; on a phone they stack in that order.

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

**Type.** Figtree for everything; Geist Mono only for data (none on the holding page). `text-7xl` headline ·
`text-lg` lead · `text-base` body · `text-sm` chip and notes. Sentence case, no eyebrows, lines under ~70 characters.

**Space.** 8 px unit; `max-w-content` page width; `mt-section` before the footer.

## Motion

One moment: the answer dot (`.route-dot` in `app/globals.css`), opacity only. `prefers-reduced-motion` stops it and
leaves the first answer lit. No animated `filter: blur` or `backdrop-filter` anywhere (WebKit crashes); no glass header.

## Words

Every visible sentence lives in `messages/en.json` and `messages/ms.json` with the same keys. Plain, specific, no
impact figures and no real manufacturer names (see the repo's `docs/SOURCES.md` rule).

## Not here yet

The product in a device frame, a live demo and real captures arrive with the app; they replace nothing above, they
are added under the first screen.
