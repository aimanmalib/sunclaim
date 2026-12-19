# 0024: The Sample data tab selects a software project first

- Status: accepted
- Date: 2026-12-19
- Refines: 0017

## Measurement
A judge-style run on a second site (delegate item `k-f419ff67`, `docs/bukti/juri-h1/`) opened the Sample data tab with
the first project in Jira's list selected: a business project. The person had to switch to the software project by hand
(two clicks) because the Rovo agent can be assigned only to work items in a software project (ADR 0011,
`docs/bukti/s1-tugasan/rest.md`), and `docs/JUDGES.md` §4 asks for that.

## Decision
- `ProjectRef` carries Jira's `projectTypeKey` as `type`, read from the same `/rest/api/3/project/search` response the
  tab already calls (`projectsFrom` in `src/jira-write.ts`, shared with the measurement script). No new scope.
- `defaultProjectKey` (`src/frontend/admin/sample-text.ts`) picks the first software project, otherwise the first
  project, and none for an empty list. The tab starts with that project; the admin can still choose any project.
- The field help says, in English and Malay, to choose a software project to assign a work item to the agent.
- `docs/JUDGES.md` and `docs/SUBMISSION.md` say Sunclaim selects a software project first.

## Rollback
`bash scripts/forge-undur.sh production` (or `development`), or replace `defaultProjectKey(state.projects)` in
`src/frontend/admin/sample-tab.tsx` with the first option again.
