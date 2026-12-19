# K0 deploy: Copy button, time-zone date, JUDGES wording (2026-12-19)

Commit `ba4044c`, deployed with `bash scripts/forge-deploy.sh <env>` (builds the copy frame, then `forge deploy`).

| Environment | Result | Version |
|---|---|---|
| development | `forge lint` no issues · Deployed | 3.3.0 (minor; no new scope) |
| production | `forge lint` no issues · Deployed | 2.1.0 (minor; no new scope) |

`npx forge install list` afterwards:

| Environment | Site | Version | Status |
|---|---|---|---|
| production | one-atlas-asus.atlassian.net: Jira | 2 | Up-to-date |
| development | one-atlas-asus.atlassian.net: Jira | 3 | Up-to-date |
| production | sasateguh-dev.atlassian.net: Jira | 2 | Up-to-date |

Not yet measured on a site: pressing **Copy** in the draft dialog and pasting the text, and the Sample data date in
the admin's time zone (delegate item `k-69c05423`).
