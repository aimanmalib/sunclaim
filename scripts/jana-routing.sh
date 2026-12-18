#!/usr/bin/env bash
# Regenerates docs/ROUTING.md from engine/route.ts and config/warranty-terms.json.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
SUNCLAIM_WRITE_ROUTING=1 npx vitest run tests/routing-doc.test.ts --reporter=dot
