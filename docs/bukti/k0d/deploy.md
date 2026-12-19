# K0d deploy: the Copy frame shows its button at once (2026-12-19)

Commit `9cb3fa1`, deployed with `bash scripts/forge-deploy.sh <env>` (it builds `resources/copy-frame/copy.js` first).
Root tests: 215 passed; the copy-frame, handshake and manifest tests also pass in a clean `git archive` copy.

| Environment | Result | Version |
|---|---|---|
| development | `forge lint` no issues · Deployed | 3.5.0 (minor; no new scope) |
| production | Deployed | 2.3.0 (minor; no new scope) |

`npx forge install list` afterwards:

| Environment | Site | Version | Status |
|---|---|---|---|
| production | one-atlas-asus.atlassian.net: Jira | 2 | Up-to-date |
| development | one-atlas-asus.atlassian.net: Jira | 3 | Up-to-date |
| production | sasateguh-dev.atlassian.net: Jira | 2 | Up-to-date |

Not yet measured on a site: time from opening the draft dialog to the Copy button, and the frame's `data-timing`
(delegate item `k-aae2e3e0`, target Sun 20 Dec 18:00 MYT).
