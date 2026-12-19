#!/usr/bin/env bash
# Full project gate: root Forge app + engine, then the site. Runs in Depot CI (and locally when needed).
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
step() { printf '\n== %s\n' "$*"; }

step "root: npm ci";        npm ci --no-audit --no-fund
step "root: typecheck";     npx tsc --noEmit
step "root: unit tests";    npx vitest run --reporter=dot
step "root: i18n";          node scripts/semak-i18n.mjs
step "root: test counts";   node scripts/semak-kiraan.mjs
if [ -f manifest.yml ]; then
  step "root: manifest";    node scripts/semak-manifest.mjs
  # forge lint needs Forge credentials once manifest.yml carries an app id; credentials never enter CI.
  if [ -n "${FORGE_API_TOKEN:-}" ]; then step "root: forge lint"; npx forge lint
  else printf 'root: forge lint not run (no Forge credentials here); offline manifest check above passed\n'; fi
fi

cd "$ROOT/site"
step "site: npm ci";        npm ci --no-audit --no-fund
step "site: unit tests";    npm test
step "site: build";         npm run build
step "site: browsers";      npx playwright install --with-deps webkit chromium
step "site: e2e";           npm run e2e
printf '\ngate: all steps passed\n'
