# Core gate (E5h), 2026-12-18 23:20 UTC

## Measured

| Check | Command | Result |
|---|---|---|
| Installation | `npx forge install list` | development · one-atlas-asus.atlassian.net: Jira · version 3 · Up-to-date |
| Load sample → panel → Remove sample on the site, English and Malay | `bash scripts/ukur-tapak.sh MSD docs/bukti/teras/rest-jira.md` | 10 of 10 decisions equal the `docs/JUDGES.md` table; four different decisions; text read back from Jira equals the text sent; 10 of 10 work items deleted ([rest-jira.md](rest-jira.md)) |
| Load sample time (5 work items) | same | 6.9 s (en), 5.8 s (ms) |
| Function invocations on the site | `npx forge logs -e development --since 7d` | one line: `getPanelState {"issueKey":"MSD-19"}` (2026-12-14, S1). No panel, admin page or Rovo action calls since the E2–E5 versions were deployed. |

The site run uses the app's own sample loader, work item reader, report parser and routing engine, with Jira's REST API
and an API token in place of `api.asUser()`. Forge storage (register, answers) cannot be reached from outside Forge,
so that run keeps it in memory.

## Not yet measured (browser lane)

| Gap | Recorded as | Evidence folder |
|---|---|---|
| Admin page, Sample data tab and panel rendered on the site (Load sample, five decisions, evidence ticks, draft) | delegate item `k-50d5b077` | `docs/bukti/teras/` |
| Rovo agent answering the JUDGES §4 questions and all four decisions; assigning a work item to the agent; Remove sample | delegate item `k-3779ff24` | `docs/bukti/ejen/` |

When both arrive, `forge logs` must show `route-claim` / `list-missing-evidence` lines for the agent questions.
