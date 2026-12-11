# 0010 — Manifest check without Forge credentials in CI

- Status: accepted
- Date: 2026-12-11

## Context
Once `manifest.yml` carries the registered app id, `forge lint` refuses to run without a Forge login
("Not logged in"). Forge credentials stay on the build host and never enter CI.

## Decision
- `scripts/semak-manifest.mjs` validates `manifest.yml` offline with `validate()` from `@forge/manifest` (pinned
  devDependency; the same schema and validators the CLI uses). It runs in the project gate everywhere.
- `forge lint` runs in the gate only when Forge credentials are present (build host). `forge deploy` runs it again on
  every deploy.
- `tests/manifest.test.ts` keeps manifest labels identical to `locales/en.json` `manifest.*` keys and asserts there is
  no outbound network permission, no agent connector, and that every manifest function points at an exported handler.
- Forge manifest translations do not list Malay, so manifest labels are English; the in-app UI shows Malay from
  `locales/ms.json`.

## Rollback
Remove the script call from `scripts/gerbang-ujian.sh`; nothing else depends on it.
