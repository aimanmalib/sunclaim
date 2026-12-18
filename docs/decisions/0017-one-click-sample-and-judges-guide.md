# 0017: One-click sample data and a generated judges' guide

- Status: accepted
- Date: 2026-12-18
- Refines: 0015, 0016

## Decision
- The sample is a fixed data file, `config/sample-data.json`: 6 fictional installations (brands from the sample terms,
  models marked "(sample)", sites named "Sample site …") and 5 fault reports in English and Malay. Every report has a
  labelled report date, so its decision does not depend on the day it is loaded. No random generator: a fixed file
  gives the same result on every site and in every test, which is what "seeded" was meant to guarantee.
- The 5 reports cover all four outcomes: a manufacturer claim (battery), installer workmanship (unsealed cable
  gland), out of warranty because the product period ended (inverter), needs information with three possible payers
  (panel, inverter, roof wiring, cause not stated), and out of warranty because the fault is installation work and
  the workmanship period ended while the panel's product warranty still runs.
- "Load sample" lives on the admin page (`Sample data` tab). It registers the installations through the same
  `Register.saveInstallation` as the form, then creates the reports as work items in a project the admin picks, as
  the admin (`asUser`), in the admin's language when the sample has it. This adds the scope `write:jira-work`
  (Jira's own API on the same site, not outbound network). The first standard work item type of the project is used.
- What was created is recorded under `sample:loaded` (project, installation ids, work item keys). "Remove sample"
  removes exactly those, plus the panel answers stored for those work items, after one dialog that lists them. Work
  items Jira will not delete are kept in the record and named, so a second press finishes. A load that fails part
  way rolls back what it created. A serial already registered by the team stops the load before anything is created.
- `docs/JUDGES.md` embeds a table of the decisions the panel gives for each sample report. A test loads the sample
  into an in-memory site, opens each work item in the panel with the default terms and parsing, and compares the
  result with the table (5/5, all four outcomes); `bash scripts/jana-contoh.sh` regenerates it.

## Consequences
- Installing or upgrading asks for one more scope; sites must accept it (`forge install --upgrade`, step E5h).
- Judges see the four decisions without typing data; the guide cannot drift from what the app does.
- Rollback: drop the tab and the scope; `config/sample-data.json` still drives the guide's table.
