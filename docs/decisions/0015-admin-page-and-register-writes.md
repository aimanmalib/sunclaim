# 0015: Admin page and installation register writes

- Status: accepted
- Date: 2026-12-18
- Refines: 0012

## Decision
- The Jira admin page (`jira:adminPage`, UI Kit) has two tabs: warranty terms and installations. Its resolver is a
  separate Forge function (`admin-resolver` → `src/admin-resolvers.ts`), so the work item panel's resolver cannot
  reach the write operations. Only Jira administrators can open an admin page.
- Terms are edited as a draft (workmanship period and evidence, product rows by component type × brand) and saved as
  one whole document under `terms:active`. The server validates it again with `parseTermsConfig`; a stored copy that
  stops validating falls back to `config/warranty-terms.json`. "Restore sample terms" deletes the key.
- Installations are validated by the engine (`engine/installation.ts`, problems as codes translated in
  `locales/*.json` under `admin.problem.*`) before any write: site, install date, optional workmanship override
  (0–600 months), at least one component, known component type, brand, serial unique within the installation and
  across the register. A write stores the record, one key per normalised serial and the index entry; an edit removes
  the serial keys the installation no longer has.
- The form does not edit a component's own warranty start (replacement unit). The engine supports it; the form keeps a
  stored value when an installation is edited. It can be added to the form without a data change.

## Consequences
The Key-Value Store has no transactions: two admins saving installations with the same serial in the same second could
both pass the uniqueness check. The register is edited by one service team on one admin page, so this is accepted;
moving to Custom Entities (0012) would not remove it either without a unique index.

## Rollback
Remove the `jira:adminPage` module and the `admin-resolver` function from `manifest.yml`; stored keys stay readable by
the panel and the actions.
