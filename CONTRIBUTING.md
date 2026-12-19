# Contributing

Thank you for looking at Sunclaim. Issues and pull requests are welcome.

## Before you start

- Node 22 (`.nvmrc`). Run `npm ci` once.
- Read `docs/decisions/` for the decisions behind the code.

## Rules a pull request must keep

- The routing engine in `engine/` stays deterministic and free of Forge imports. Every routing rule has a unit test;
  no skipped or focused tests.
- Every user-facing string lives in `locales/en.json` and `locales/ms.json` (app) or `site/messages/*.json` (site), with
  the same keys in English and Malay.
- Values that may change (warranty terms, periods, required evidence) live in `config/` or admin storage, not in code.
- No outbound network from the app: no `external.fetch`, no `permissions.external`, no language model calls.
- No real manufacturer names, models or customers in sample data. Sample terms are fictional and labelled.
- After a change to `engine/route.ts` or `config/warranty-terms.json`, run `bash scripts/jana-routing.sh` and commit
  the regenerated `docs/ROUTING.md`.

## Checks

```bash
npx tsc --noEmit
npx vitest run
node scripts/semak-i18n.mjs
bash scripts/gerbang-ujian.sh   # everything, including the site build and browser tests
```

A new decision gets a new record in `docs/decisions/`. Keep commits small.
