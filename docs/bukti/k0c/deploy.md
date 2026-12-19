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

At deploy time two checks were still to come on a site. Measured afterwards: installation link → R1 decision took about
5 min 55 s with the `docs/JUDGES.md` wording ([../juri-h1/README.md](../juri-h1/README.md)). Remove sample on the
second site kept the sample work items (no Delete work items permission), so the default project after Remove sample
could not be checked there; that fault and its fix are in ADR 0026 ([../n10u/README.md](../n10u/README.md)).
