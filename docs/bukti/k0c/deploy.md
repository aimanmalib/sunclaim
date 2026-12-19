# K0c deploy: Sample data selects a software project first (2026-12-19)

Commit `05ab6cb`, deployed with `bash scripts/forge-deploy.sh <env>`. Root tests in a clean `git archive` copy: 207 passed.

| Environment | Result | Version |
|---|---|---|
| development | `forge lint` no issues · Deployed | 3.4.0 (minor; no new scope) |
| production | `forge lint` no issues · Deployed | 2.2.0 (minor; no new scope) |

`npx forge install list` afterwards:

| Environment | Site | Version | Status |
|---|---|---|---|
| production | one-atlas-asus.atlassian.net: Jira | 2 | Up-to-date |
| development | one-atlas-asus.atlassian.net: Jira | 3 | Up-to-date |
| production | sasateguh-dev.atlassian.net: Jira | 2 | Up-to-date |

Not yet measured on a site: the default project after Remove sample and Load sample, and how long it takes from opening
a work item to the decision with the new `docs/JUDGES.md` wording (delegate item `sunclaim-k0c`).
