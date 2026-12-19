#!/usr/bin/env bash
# Deploy the Forge app and keep rollback tags: forge-<env>-semasa = deployed now, forge-<env>-sebelum = deployed before.
# Usage: scripts/forge-deploy.sh <development|staging|production> [forge deploy flags, e.g. --approve MAJOR_VERSION_RULE]
#   (needs Forge credentials in the environment; a scope change asks for --approve MAJOR_VERSION_RULE)
# Rollback: scripts/forge-undur.sh <env>
set -euo pipefail
env="${1:?usage: forge-deploy.sh <environment>}"
case "$env" in development|staging|production) ;; *) echo "unknown environment: $env" >&2; exit 2;; esac
cd "$(dirname "${BASH_SOURCE[0]}")/.."
[ -z "$(git status --porcelain)" ] || { echo "working tree not clean; commit before deploying" >&2; exit 1; }
now="forge-${env}-semasa"; before="forge-${env}-sebelum"
if prev="$(git rev-parse -q --verify "refs/tags/$now^{commit}")"; then git tag -f "$before" "$prev" >/dev/null; fi
node scripts/bina-copy-frame.mjs
npx forge deploy -e "$env" --non-interactive "${@:2}"
git tag -f "$now" HEAD >/dev/null
echo "forge-deploy: $env = $(git rev-parse --short HEAD) (rollback tags are local to this clone)"
