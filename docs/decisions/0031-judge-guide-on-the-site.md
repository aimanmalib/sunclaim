# 0031: The judge guide is a page of the site, generated from the testing guide

- Status: accepted
- Date: 2026-12-22
- Refines: 0017

## Context
A judge who opens the site finds a short version of one test and no full guide. The guide itself is
`docs/JUDGES.md`, and its decision table is generated from the engine (ADR 0017). A second, hand-written copy on the
site would drift from it. The site image is built from `site/` alone, so the page cannot read `docs/` while building.

## Decision
- `/judges` shows the whole guide. `scripts/jana-panduan.mjs` converts `docs/JUDGES.md` into
  `site/data/judge-guide.json`, which is committed; `tests/site-judges.test.ts` converts it again and fails on a stale
  copy. `scripts/jana-contoh.sh`, which rewrites the table, runs the conversion too.
- The converter knows only the Markdown the guide uses. Anything else stops it, so nothing reaches the page as raw
  text or disappears. No Markdown library is added to the site.
- Links to files beside the guide become links to the same files in the repository.
- The steps stay in English, matching the English labels in Jira. The headline, navigation, caption and a note about the
  language are in English and Malay.
- The page opens with the full site: before `publicAt` it answers 404 and the header does not link to it.
- One product capture is shown, cut from `docs/gallery/03-product-fault-chosen.png`.

## Consequences
- Changing the guide means running `node scripts/jana-panduan.mjs` and deploying the site.
- The submission's judge guide link is `https://sunclaim.sasateguh.com/judges`.
