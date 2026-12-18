# J2 production deploy (2026-12-18 23:35 UTC)

- `bash scripts/forge-deploy.sh production` at `1517d6c`: `forge lint` "No issues found", "Deployed Sunclaim to the
  production environment", production app version 2.0.0 (same code as development version 3; the production
  environment had only the 11 Dec skeleton before).
- `npx forge install -e production --site one-atlas-asus.atlassian.net --product jira`: scopes `read:jira-work`,
  `write:jira-work`, `storage:app` (no egress); "Install in Jira complete!".
- `npx forge install list` after the install:

  | Environment | Site | Version | Status |
  |---|---|---|---|
  | production | one-atlas-asus.atlassian.net: Jira | 2 | Up-to-date |
  | development | one-atlas-asus.atlassian.net: Jira | 3 | Up-to-date |

- The production install is the one judges get. Its install link comes from the developer console
  (Distribution → Sharing); the second-site run (install link → first decision, timed) is recorded in
  `docs/TEST-RESULTS.md` once it has been done.
