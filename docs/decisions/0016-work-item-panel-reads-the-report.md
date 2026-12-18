# 0016: Work item panel reads the fault report and drafts the claim pack

- Status: accepted
- Date: 2026-12-18
- Refines: 0012

## Decision
- The panel reads the work item it is shown on (summary, description, created date) through Jira's REST API as the
  signed-in user. This adds one scope, `read:jira-work`; it is Jira's own API on the same site, not outbound network.
  The work item key always comes from the Forge context, never from the payload.
- The report is read deterministically (`engine/report-text.ts`): a fault cause or report date only from a labelled
  line ("Cause: installation", "Punca: pemasangan", "Reported on: 2025-01-09"); serial numbers from a labelled line
  first, then any word that mixes letters and digits. The panel uses the first candidate that is in the installation
  register. Labels, cause words, the serial shape and the candidate limit are data in `config/report-parsing.json`.
  No free-text guessing of the cause: an unlabelled report gives "Needs information" and the panel asks for it.
- When the report date is not labelled, the work item's created timestamp is used, converted to a calendar day in the
  terms' time zone (same rule as the engine).
- What the team tells the panel (the fault cause, overriding the report, and which evidence is attached) is stored per
  work item in the Key-Value Store under `report:<ISSUE-KEY>`, keeping only known causes and evidence ids.
- The draft (`engine/claim-pack.ts`) exists for all four outcomes: a claim to the manufacturer, a workmanship job for
  the installation team, an out-of-warranty notice for the customer, a request for the missing information. It is
  plain text in the viewer's language, shown in an editable dialog. Nothing is sent; the dialog has no send button.
- The panel needs no Rovo: it calls the same engine the Rovo actions will call.

## Consequences
Adding `read:jira-work` means each site must accept the new scope (`forge install --upgrade`) before the new panel
works there. Evidence ticks are the team's word, not a check of the attachments; reading attachments would need more
scope and is out of scope for this version.

## Rollback
Return the panel resolver to `getPanelState` (commit before this record) and remove `read:jira-work`; `report:*` keys
are then unused and harmless.
