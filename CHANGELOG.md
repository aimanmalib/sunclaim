# Changelog

## 1.0.1, 2026-12-19

No change to the app.

- `scripts/nota-dalaman-keluar.sh`: one command that keeps the maintainers' working notes out of the public repository
  (ADR 0027).
- Evidence records in `docs/bukti/` now point to the site measurements made after each deploy.

## 1.0.0, 2026-12-19

The Codegeist 2026 submission.

- Routing engine with four outcomes (Manufacturer claim, Installer workmanship, Out of warranty, Needs information),
  warranty end dates in whole calendar months, and the missing evidence for each claim.
- Jira work item panel: decision, reasons, evidence checklist, fault cause choice, and an editable claim pack draft
  with a Copy button.
- Admin page: installation register, warranty terms, and a Sample data tab that loads and removes 6 fictional
  installations and 5 fault reports. Restore installations repairs a site where Jira kept the sample work items.
- Rovo agent **Sunclaim** with five actions; the only write (`record-decision`) needs the person's confirmation.
- English and Malay throughout.
