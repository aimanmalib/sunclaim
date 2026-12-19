# Test results

Measured runs on real Jira sites. Unit and end-to-end tests run in CI (`bash scripts/gerbang-ujian.sh`).

| Run | When (UTC) | Evidence | Result |
|---|---|---|---|
| Core gate: sample loader, panel reader and routing over Jira's REST API, English and Malay | 2026-12-18 23:20 | [bukti/teras/](bukti/teras/README.md) | 10 of 10 decisions equal `docs/JUDGES.md`; 10 of 10 work items deleted |
| Admin page, Sample data tab and panel in the browser (delegate `k-50d5b077`) | 2026-12-18 23:25 | [bukti/teras/](bukti/teras/README.md) | 5 of 5 decisions equal `docs/JUDGES.md`; Load sample 9.5 s |
| Rovo agent (delegate `k-3779ff24`) | 2026-12-18 23:55 | [bukti/ejen/](bukti/ejen/README.md) | 4 of 4 decisions equal `docs/JUDGES.md` §3 |
| Judge run on a second site, production install from the link (delegate `k-f419ff67`) | 2026-12-19 00:10 | [bukti/juri-h1/](bukti/juri-h1/README.md) | 5 of 5 decisions equal `docs/JUDGES.md` §3; installation link → R1 decision, about 5 min 55 s |

The judge run's target was 2 minutes from the link to the first decision; it was not met. About 2 min 10 s went on
finding the panel, and the sample was loaded into a business project by default. Fixes: `docs/JUDGES.md` names
both places the panel appears; the Sample data tab selects a software project first, ADR 0024. A repeat run is
scheduled.

## Submission check, 2026-12-19

| Check | Command | Result |
|---|---|---|
| (a) Production installation link exists | `grep -i sunclaim` on the host file that lists production installation links (not in the repository) | pass: one line |
| (b) Production install is current | `npx forge install list` after `bash scripts/forge-deploy.sh production` (version 2.4.0, commit `bcbe633`) | pass: both sites Up-to-date |
| (c) One-click sample gives four different decisions | `npx vitest run tests/sample.test.ts` and `bash scripts/ukur-tapak.sh MSD` on one-atlas-asus, 07:17 UTC ([n10u/rest-jira.md](bukti/n10u/rest-jira.md)) | pass: 10 of 10 equal `docs/JUDGES.md` (Manufacturer claim, Installer workmanship, Out of warranty, Needs information), English and Malay; 10 of 10 removed |
| (d) Agent actions return the four decisions, not only Needs information | `npx forge logs -e production --since 3d` ([n10u/forge-logs-production.txt](bukti/n10u/forge-logs-production.txt)) and the development agent transcript ([ejen/README.md](bukti/ejen/README.md)) | pass: production `route-claim` gave Manufacturer claim (MSD-35) and Installer workmanship (MSD-36), `list-missing-evidence` Needs information (MSD-38); development agent 4 of 4, including Out of warranty (MSD-32) |

The same check found one fault on the second site: Remove sample deleted the installations while Jira kept the five
work items (the admin had no Delete work items permission), so the first one read Needs information and the tab offered
no way back ([n10u/sekat-remove-sample.txt](bukti/n10u/sekat-remove-sample.txt)). Fixed in version 2.4.0, ADR 0026:
the installations now stay while a sample work item stays, and a **Restore installations** button repairs a site left
in that state. A delegate run on that site checks the button (item `k-be2cf455`).
