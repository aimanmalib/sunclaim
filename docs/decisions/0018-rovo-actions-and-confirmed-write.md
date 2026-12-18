# 0018: Rovo actions share the panel engine; the one write needs a confirmation input

- Status: accepted
- Date: 2026-12-18
- Refines: 0011, 0016

## Decision
- The agent has five actions. Four read and use `actionVerb: GET`: `lookup-installation`, `route-claim`,
  `list-missing-evidence` and `draft-claim-pack`. One writes and uses `actionVerb: UPDATE`: `record-decision`, which comments
  the decision on the work item and assigns it back to its reporter (the hand-back from ADR 0011).
- The three routing actions call `panelApi().assess`, the same function the work item panel uses. The agent and the panel
  therefore give the same decision for the same work item, including the cause and evidence the team saved in the panel.
- The work item is the key the person names (`issueKey` input). If they name none, it is the work item in the action
  context (`context.jira.issueKey`, else `issueId`, because the documentation example shows a number there). With no work item,
  the action routes only the facts the person stated.
- Facts the person states in chat (serial number, report date, fault cause) replace what the report text says. A stated
  cause of `unknown` replaces nothing. The engine checks every input, so a wrong value from the agent can only lead to
  "Needs information", never to a claim.
- The documentation does not say that Rovo asks for confirmation before an UPDATE action runs. So `record-decision` has a
  required boolean input `confirmed`, and the prompt tells the agent to set it only after the person says yes. Without it
  the action changes nothing. It also writes nothing when Jira refuses to show the work item, and it does not reassign
  the work item if Jira refuses the comment.
- Jira calls run as the person using the agent (`api.asUser()`), the same as the panel, so Jira permissions still apply.
- Results are structured (decision id and label, reasons, warranty windows, required/missing evidence, draft subject and
  body). Text comes from `locales/*.json` in the language the agent passes (`en`/`ms`), else the context locale.
- Each action logs only the work item key, decision and error code, never the report text.

## Consequences
- Automation-triggered agents do not invoke UPDATE actions (Forge documentation), so automation only gets the read actions.
- Function keys are at most 23 characters (manifest validation): `missing-evidence-fn`.

## Rollback
Remove `record-decision` from the manifest and the agent; the read actions do not depend on it.
