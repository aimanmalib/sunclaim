# 0011 — Agent flow: assign the fault report to Sunclaim

- Status: accepted
- Date: 2026-12-11

## Context
The product needed to know whether a Jira work item can be assigned to a Forge `rovo:agent` (no agent connector,
no external server). The manifest reference documents work-item assignment only for agent connectors, so it was
measured on the build site (`docs/P0.md` section 2, `docs/bukti/s1-tugasan/rest.md`).

## Measurement
- The Sunclaim agent appears as an assignable user on software-project work items, not on service-desk work items.
- Assigning a work item to it starts an agent session, and the agent calls the app's actions with the work item key.

## Decision
- Main flow: a service coordinator assigns the fault report to Sunclaim; the agent looks up the installation, routes the
  claim and lists missing evidence using the app's actions, then hands the work item back to a person.
- Writing the decision back to the work item (a comment, and returning the assignee to the reporter) is an action with
  `actionVerb: UPDATE`, so the agent asks for confirmation before it changes anything.
- The Jira panel calls the same engine directly, so the app also works on sites without Rovo.
- The judge guide names the requirement: a Jira software project for the assignment step.

## Rollback
If assignment stops working on a judging site, the same actions serve Rovo chat on the work item
("ask Sunclaim about this fault report"); only the demo flow and guide wording change.
