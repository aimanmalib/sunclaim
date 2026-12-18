#!/usr/bin/env bash
# Measures the core path on a real Jira site: Load sample → panel → Remove sample, in English and Malay, through the
# Jira REST API (scripts/ukur-tapak/tapak.ukur.ts). Creates five work items per language in PROJECT and deletes them.
# Usage: bash scripts/ukur-tapak.sh PROJECT [OUT.md]
# Needs UKUR_SITE, UKUR_EMAIL and UKUR_TOKEN in the environment (an Atlassian API token for a member of the site).
# Not part of the test suite or CI.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
: "${UKUR_SITE:?set UKUR_SITE}" "${UKUR_EMAIL:?set UKUR_EMAIL}" "${UKUR_TOKEN:?set UKUR_TOKEN}"
export UKUR_PROJECT="${1:?usage: scripts/ukur-tapak.sh PROJECT [OUT.md]}"
export UKUR_OUT="${2:-}"
npx vitest run --config scripts/ukur-tapak/vitest.config.ts --reporter=dot
