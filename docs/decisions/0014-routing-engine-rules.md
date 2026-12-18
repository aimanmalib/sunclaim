# 0014: Routing engine rules, warranty dates and sample terms

- Status: accepted
- Date: 2026-12-18

## Decision
The routing engine (`engine/route.ts`) checks a fault report in a fixed order: serial number, register entry,
report date, warranty start date, report not before start. Then a decision table over fault cause × product
warranty × workmanship warranty (`decide`). `docs/ROUTING.md` is generated from that function and from
`config/warranty-terms.json`; a test fails when the committed file is stale (`bash scripts/jana-routing.sh` rewrites it).

- **Overlap rule.** An installation fault goes to the installer's workmanship warranty even while the product
  warranty is active, because a product warranty excludes improper installation (docs/SOURCES.md S1). When the
  workmanship period has also ended, the result is `Out of warranty`. A product fault never moves to the installer.
- **Cause not known.** The engine asks for the cause (`Needs information`) whenever the answer depends on it, and
  answers `Out of warranty` straight away only when both warranties have certainly ended. It does not guess a cause.
- **Missing terms.** No terms for the component type × brand gives `Needs information` (warranty terms), except for
  an installation fault, which is decided on the workmanship period alone.
- **Dates.** Warranty periods are whole calendar months (the source document states 144 months, S1). A period of N
  months starting on day D covers through the day before D + N months, clamped to month end. Timestamps are turned
  into calendar days in the installer's time zone, set in config (`timeZone`). A component's own install date (a
  replacement unit) wins over the installation date.
- **Sample terms.** Four fictional brands (Arunel, Ostrid, Quillox, Vantrel), labelled `sample terms`. A web search on
  2026-12-18 found no solar panel, inverter or battery maker with any of these names.

## Rollback
The rules sit in one function (`decide`) and the order in `routeClaim`; changing a rule changes the generated table
and its tests, nothing else.
