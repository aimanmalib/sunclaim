# 0022: An agent write on the site always needs a person's step

- Status: accepted
- Date: 2026-12-19
- Refines: 0011, 0018

## Context
ADR 0011 chose the assign flow (a work item assigned to the agent starts an agent session). ADR 0018 added the
`record-decision` action (`actionVerb: UPDATE`, required input `confirmed`) and noted that the documentation does not say
whether Rovo asks for confirmation before an `UPDATE` action runs. Two delegate runs have now measured it on
one-atlas-asus.atlassian.net:

- Development install, delegate item `k-3779ff24` (2026-12-19 00:01 UTC): MSD-31 assigned to the agent. The **Agent
  sessions** section showed «Sunclaim has finished», «Outcome: Installer workmanship», marked «Only visible to you», with
  Dismiss · Refine in Chat · Draft comment. The comments API returned `[]` for 4 minutes (`docs/bukti/ejen/`).
- Production install, delegate item `k-f16bfe84` (00:45–00:49 UTC): MSD-36 assigned to the agent, the same session.
  Typing «yes» in «Tell Sunclaim what to do…» moved to Rovo chat, which showed a «Please review» card: «Record the warranty
  decision on the work item · Work item key: MSD-36 · Confirmed by the person: true», Confirm selected / Cancel. Confirm was
  not pressed; the work item had no comment.

## Decision
- `record-decision` keeps its required `confirmed` input. Rovo adds its own «Please review» card before the `UPDATE` action
  runs, so a write needs two signs from the person: the «yes» and **Confirm selected**. The other path is **Draft comment**
  in the agent session, which the person posts.
- Product text (README, `docs/JUDGES.md`, `docs/SUBMISSION.md`, the film's shot list) never says or shows the agent
  posting without one of those steps, and never shows a posted decision comment as evidence until one has been captured.
- The film's `rekod` scene shows the «Please review» card, the state that was captured.

## Consequences
- No code or manifest change. The narration line «only after a person says yes» stays true.
- A judge sees the review card, not a comment, unless they press Confirm selected.
- Undo: if a later capture shows the comment after Confirm selected, the shot list may add it as a third picture; this
  record still holds.
