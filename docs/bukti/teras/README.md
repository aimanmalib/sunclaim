# Core gate (E5h), 2026-12-18 23:20 UTC

## Measured

| Check | Command | Result |
|---|---|---|
| Installation | `npx forge install list` | development · one-atlas-asus.atlassian.net: Jira · version 3 · Up-to-date |
| Load sample → panel → Remove sample on the site, English and Malay | `bash scripts/ukur-tapak.sh MSD docs/bukti/teras/rest-jira.md` | 10 of 10 decisions equal the `docs/JUDGES.md` table; four different decisions; text read back from Jira equals the text sent; 10 of 10 work items deleted ([rest-jira.md](rest-jira.md)) |
| Load sample time (5 work items) | same | 6.9 s (en), 5.8 s (ms) |
| Function invocations on the site | `npx forge logs -e development --since 7d` | one line: `getPanelState {"issueKey":"MSD-19"}` (2026-12-14, S1). No panel, admin page or Rovo action calls since the E2–E5 versions were deployed. |
| Admin page, Sample data tab and panel on the site | delegate item `k-50d5b077`, 2026-12-18 23:25–23:36 UTC, development install, project MSD | 5 of 5 panel decisions equal the `docs/JUDGES.md` table; Load sample 9.5 s (23:26:04 → 23:26:13 UTC); panel opened → decision on screen 4.1–9.0 s; evidence tick kept after reload; draft dialog has no send button ([nota.md](nota.md), [admin-tab.png](admin-tab.png), [panel-en.png](panel-en.png), [panel-r4.png](panel-r4.png), [draf-r1.png](draf-r1.png)) |

Three gaps the delegate run found were fixed afterwards: `docs/JUDGES.md` now says how the panel opens (**View app
actions** → **Sunclaim**), the Sample data tab shows the date in the admin's time zone, and the draft dialog has a
**Copy** button (ADR 0021).

The site run uses the app's own sample loader, work item reader, report parser and routing engine, with Jira's REST API
and an API token in place of `api.asUser()`. Forge storage (register, answers) cannot be reached from outside Forge,
so that run keeps it in memory.

## Not yet measured (browser lane)

| Gap | Recorded as | Evidence folder |
|---|---|---|
| Rovo agent answering the JUDGES §4 questions and all four decisions; assigning a work item to the agent; Remove sample | delegate item `k-3779ff24` | `docs/bukti/ejen/` |

When both arrive, `forge logs` must show `route-claim` / `list-missing-evidence` lines for the agent questions.
