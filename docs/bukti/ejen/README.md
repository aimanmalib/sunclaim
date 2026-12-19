# Rovo agent on the site, 2026-12-18 23:55 – 2026-12-19 00:08 UTC

Delegate item `k-3779ff24`. Site one-atlas-asus.atlassian.net, Jira in English, project MSD, sample loaded by delegate
item `k-50d5b077`. The agent was the **development** install of Sunclaim. The questions are the ones in
`docs/JUDGES.md` §4, typed in a browser by the delegate lane. Full record: [transkrip.md](transkrip.md).

## Four decisions against `docs/JUDGES.md` §3

| Sample | Work item | Agent decision | `docs/JUDGES.md` §3 | Missing list |
|---|---|---|---|---|
| R1 | MSD-30 | Manufacturer claim | Manufacturer claim | equal (4 items) |
| R2 | MSD-31 | Installer workmanship | Installer workmanship | equal (3 items) |
| R3 | MSD-32 | Out of warranty | Out of warranty | equal (none) |
| R4 | MSD-33 | (cause missing) | Needs information | equal: «Whether the fault is in the product or in the installation» |

The serial number lookup (QX-50-0007) returned the sample installation. Remove sample took 9 s and removed 5 work items
and 6 installations.

`npx forge logs -e development --since 2d` shows the matching action calls, each `ok:true`: `route-claim` for MSD-30,
MSD-31 (twice: chat, then the assignment) and MSD-32, `list-missing-evidence` for MSD-33 (`needs_information`) and
`lookup-installation` ([forge-logs-development.txt](forge-logs-development.txt)).

## Finding 1: two agents named «Sunclaim (Jira)»

The development and production installs are both on this site, so the Rovo agent picker lists two agents with the same
name: production has the purple icon, development the blue one. The development agent answers production sample keys
with Needs information, because the sample lives in the other install's storage. A judge has one install, so no code
or manifest change. The production run (delegate item `k-f16bfe84`, 2026-12-19 00:33–00:49 UTC) used the production
agent after loading the production sample: «ejen "Sunclaim" PROD (akaun ejen 712020:4a8e0178…, bukan DEV 1065b427…)»,
and it answered R1 with Manufacturer claim and R4 with the missing fault cause.

## Finding 2: the agent does not post a comment by itself

Measured twice:

- Development, MSD-31 assigned to the agent: the **Agent sessions** section shows «Sunclaim has finished», «Outcome:
  Installer workmanship», marked **Only visible to you**, with **Dismiss · Refine in Chat · Draft comment**. The comments
  API returned `[]` for 4 minutes afterwards ([ejen-tugasan-msd31.png](ejen-tugasan-msd31.png)).
- Production, MSD-36 assigned to the agent: the same session. Typing «yes» in «Tell Sunclaim what to do…» opened a Rovo
  **Please review** card: «Record the warranty decision on the work item · Confirmed by the person: true» with
  **Confirm selected / Cancel**. Confirm was not pressed; the work item has no comment.

So a comment needs a person: **Draft comment**, or «yes» followed by **Confirm selected**. ADR 0022 records this.

## Files

- [transkrip.md](transkrip.md): questions, answers, assignment and removal, with times.
- [ejen-1.png](ejen-1.png) … [ejen-5.png](ejen-5.png): the Rovo panel after each answer.
- [ejen-tugasan-msd31.png](ejen-tugasan-msd31.png): MSD-31 with the agent session expanded.
- [remove-dialog.png](remove-dialog.png), [remove.png](remove.png): Sample data tab before and after Remove sample.
- [forge-logs-development.txt](forge-logs-development.txt): function log lines for the two days.
