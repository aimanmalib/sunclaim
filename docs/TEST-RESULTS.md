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
