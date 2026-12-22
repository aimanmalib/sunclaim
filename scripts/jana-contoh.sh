#!/usr/bin/env bash
# Regenerates the sample decisions table in docs/JUDGES.md from config/sample-data.json, run through the work item
# panel with the default terms (tests/helpers/sample-run.ts).
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
SUNCLAIM_WRITE_JUDGES=1 npx vitest run tests/judges.test.ts --reporter=dot
node scripts/bina-enjin-laman.mjs   # the engine and sample behind the site's /try page
node scripts/jana-panduan.mjs   # the site copy of the same guide
