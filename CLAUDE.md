# Sunclaim — working rules for coding agents

Sunclaim is a Jira app (Atlassian Forge, UI Kit) with a Rovo agent for solar installer service teams. From a fault report it decides
whose warranty applies (`Manufacturer claim` / `Installer workmanship` / `Out of warranty` / `Needs information`), lists missing
evidence, and drafts a claim pack. A person sends the claim; the app never submits anything.

## Layout
- `manifest.yml`, `src/` — Forge app (panel, admin page, resolvers, Rovo actions, agent prompt in `resources/`).
- `engine/` — routing engine, plain TypeScript, **no Forge imports**; used by the app, the actions and the site.
- `config/` — default data (warranty terms marked "sample terms"); `locales/{en,ms}.json` — every UI string.
- `site/` — public site (Next.js, house kit). Its own `package.json`, tests and deploy script.
- `docs/decisions/` — decision records (English). `docs/P0.md` — measurements. `docs/SOURCES.md` — sources for every claim.

## Commands (Node 22)
- `npm ci` · `npx tsc --noEmit` · `npx vitest run` · `node scripts/semak-i18n.mjs` · `npx forge lint` (once `manifest.yml` exists)
- `bash scripts/jana-routing.sh` regenerates `docs/ROUTING.md` after any change to `engine/route.ts` or `config/warranty-terms.json`.
- Full gate (root + site, including site build and Playwright): `bash scripts/gerbang-ujian.sh` — runs in CI.

## Rules
- No outbound network from the app: no `external.fetch`, no `permissions.external`, no LLM calls, no `rovo:agentConnector`.
- No real manufacturer names, logos, models or customers in sample data, UI, video, deck or site. Sample terms are fictional and labelled.
- No impact figures or warranty claims in public text without an entry in `docs/SOURCES.md`.
- Every user-facing string lives in `locales/*.json` (app) or `site/messages/*.json` (site), in English and Malay with the same keys.
- Values that may change (terms, periods, required evidence, dates) live in config or admin storage, not in code.
- The engine is deterministic; every routing rule has a unit test. No skipped or focused tests.
- New decision → new record in `docs/decisions/`; superseding records say `Supersedes: NNNN`, old records are not edited.
- Small commits; never force-push or squash.
- Site: no animated `filter: blur` / `backdrop-filter`; test on WebKit (iPhone 13) and at 320 px width.
