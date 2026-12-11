# S1 — Can a Jira work item be assigned to the Sunclaim agent? (REST measurement)

Site: `one-atlas-asus.atlassian.net` (build site with Rovo). App: Sunclaim, development environment, version 2.
Measured 2026-12-11 14:55–15:03 UTC with the Jira REST API v3 (basic auth, token kept on the build host).

| Step | Request | Result |
|---|---|---|
| App account exists | `GET /rest/api/3/user/search?query=Sunclaim` | one user, display name `Sunclaim`, `accountType: app` |
| Assignable in a service-desk project | `GET /rest/api/3/user/assignable/search?issueKey=FAC-276` (17 users) | 16 `atlassian` + 1 `app` (`Automation for Jira`); **Sunclaim not listed** |
| Assignable in a software project | `GET /rest/api/3/user/assignable/search?issueKey=MSD-18` (21 users) | 16 `atlassian` + 5 `app`, including **`Sunclaim`** and other Rovo agents |
| Test work item | `POST /rest/api/3/issue` (project MSD, Task, label `sunclaim-s1`, fictional serial `SMP-INV-0001`) | `MSD-19` |
| Assign to agent | `PUT /rest/api/3/issue/MSD-19/assignee` with the Sunclaim account id | HTTP 204; assignee reads back `Sunclaim` |
| What happened | `GET /rest/api/3/issue/MSD-19?expand=changelog` | changelog: `assignee` → `Sunclaim` at 14:58:32 UTC, then `AgentSession` "session … started" at 14:58:33 UTC |
| Agent used the app's action | `forge logs -e development` | `INFO 2026-12-11T14:58:39.739Z … lookup-installation {"issueKey":"MSD-19","found":false}` |

Reading: assigning the work item started a Rovo agent session for Sunclaim, which read the work item, extracted the serial
number and called the app's `lookup-installation` action with the work item key in its context, six seconds after
assignment. The serial is not registered (no installation register yet), so the action returned `found: false`.
No comment was written to the work item by 15:03 UTC; the agent's reply lives in the agent session view
(screenshots requested from the browser lane, files `1-assignee.png` … `4-surfaces.png` in this folder).
