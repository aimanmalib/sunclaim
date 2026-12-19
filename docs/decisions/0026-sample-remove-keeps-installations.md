# 0026: Remove sample keeps the installations while Jira keeps a sample work item

- Status: accepted
- Date: 2026-12-19
- Refines: 0017

## Measurement
Delegate run for item `k-06963ad3` on the second site (production install, 2026-12-19 04:27 UTC,
`docs/bukti/n10u/sekat-remove-sample.txt`): Remove sample deleted the 6 installations but none of the 5 work items,
because the admin had no Delete work items permission in that project (`/rest/api/3/mypermissions`: `DELETE_ISSUES`
false). The tab then showed "0 installations and 5 work items", offered only Remove sample (which failed the same way),
and the first sample work item read Needs information ("serial number is not in the installation register") instead of
Manufacturer claim (`panel-r1-tanpa-pemasangan.png`). The site was stuck until someone with that permission deleted the
work items by hand.

## Decision
- Remove sample deletes the installations only when every sample work item is gone. When Jira keeps one or more, the
  record keeps all its installations and lists the work items left; the warning says the installations stay and the
  work items keep their decisions. A second press after the work items are deleted finishes the job.
- A record that an earlier version left with work items but no installations gets a **Restore installations** button
  (resolver `restoreSample`), which registers the sample installations again under the same record. When a sample
  serial was registered meanwhile, nothing is saved and the serial is named, as in Load sample.
- Load sample registers every installation before it saves the record; a refused installation undoes the ones saved.
- No new scope: the permission is not checked in advance (that would need a further read scope and a major version).

## Rollback
`bash scripts/forge-undur.sh production` (or `development`), or revert the commit; records written by this version
stay readable by the previous one.
