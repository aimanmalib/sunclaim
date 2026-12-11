# 0001 — Repository layout and site kit

- Status: accepted
- Date: 2026-12-11

## Context
Sunclaim is a Forge app (Jira panel, admin page, Rovo agent and actions) plus a public site that hosts an interactive router.
The `forge` CLI and judges expect `manifest.yml` at the repository root. The routing logic must be shared by the app, the Rovo
actions and the site.

## Decision
- Forge app at the root: `manifest.yml`, `package.json`, `src/`.
- Routing engine in `engine/`: plain TypeScript with no Forge imports, unit-tested with Vitest.
- Default warranty terms in `config/`, UI strings in `locales/{en,ms}.json`.
- Public site in `site/`, started from our own house site kit (Next.js, Playwright end-to-end tests, container deploy script).
  The kit's sample product is replaced entirely during the event; `site/THIRD_PARTY.md` lists what came from where.
- One gate script, `scripts/gerbang-ujian.sh`, runs root and site checks; CI runs it unchanged.

## Consequences
- The site compiles the same `engine/` for the browser, so the router on the site and the app cannot drift.
- Two `package.json` files (root and `site/`) with separate lockfiles; the gate installs both.
- Rollback: the site can be removed without touching the app (and the reverse).
