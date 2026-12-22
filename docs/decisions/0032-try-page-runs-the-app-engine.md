# 0032: The site's /try page runs the app's own engine

- Status: accepted
- Date: 2026-12-22
- Refines: 0001

## Context
The app needs a Jira site to try. A judge with only a browser could read about the decision but not change a cause and
see the answer move. The site image is built from `site/` alone, so a page cannot import `engine/`, and a second
implementation of the rules would drift from the app.

## Decision
- `/try` opens the five sample reports of `config/sample-data.json`. Choosing the cause gives one of the four answers at
  once, with both warranty end dates, the reasons and what is still missing.
- `scripts/bina-enjin-laman.mjs` bundles the engine, the report reader, the panel model, the sample terms and the app's
  own wording in both languages into one file, `site/lib/try-engine.mjs`, which is committed. Its whitespace is removed so that it is
  not a second copy of the source to read; names are kept.
- `tests/helpers/try-page.ts` bundles again and fails on a stale file. It also compares the page with the real panel
  resolver for every report, language and cause.
- Everything runs in the browser and no choice is sent. There is no free-text entry: the page shows the sample, labelled
  as fictional terms. Evidence ticks, drafts and the agent stay in the app.

## Consequences
- After a change in `engine/`, `config/`, `locales/` or the panel model, run `node scripts/bina-enjin-laman.mjs` and
  deploy the site.
- The page opens with the full site, like `/judges`.
