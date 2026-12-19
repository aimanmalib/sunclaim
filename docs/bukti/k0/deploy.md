# K0 deploy: Copy button, time-zone date, `docs/JUDGES.md` wording (2026-12-19)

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

At deploy time two checks were still to come on a site. Measured afterwards on the production install (delegate item
`k-69c05423`, 19 Dec): **Copy** worked, the pasted text equals the dialog text (same sha256), but the button appeared
about 12 s after the dialog opened (fixed in ADR 0025, [../k0d/README.md](../k0d/README.md)); the Sample data date
shows without the «UTC» label, so it is in the admin's time zone (the sample was loaded at a time when the UTC and
Malaysia dates were the same, so the screenshot does not tell the two apart).
