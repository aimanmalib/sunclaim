# Admin page, Sample data tab and work item panel on the site (E5h a), 2026-12-18 23:25–23:36 UTC

Site: one-atlas-asus.atlassian.net · app Sunclaim, development environment `6dac1760-bde2-4c5b-ba45-da99c716bce8`
(admin page `/jira/settings/apps/c9c17051-63c0-47b9-90cf-adeeb4aa2273/6dac1760-bde2-4c5b-ba45-da99c716bce8`) ·
Jira language en_GB, time zone Asia/Kuala_Lumpur · project MSD (Marketing Software Development). Clicks made in the
site owner's browser by the delegate lane (delegate item `k-50d5b077`), following `docs/JUDGES.md` §2–§3.

## Timing

| Step | Time |
|---|---|
| Load sample pressed (Sample data tab, project MSD) → tab lists MSD-30 … MSD-34 | 9.5 s (23:26:04 → 23:26:13 UTC) |
| Load sample pressed → first decision read in the MSD-30 panel | 74.6 s wall clock, most of it the delegate opening the work item and the app menu; the decision was already on screen at the first read after the panel opened |
| Panel opened → decision on screen (MSD-31, -32, -34, -33) | 4.1 s, 9.0 s, 4.4 s, 4.3 s (read once a second) |

## Five decisions (all equal the `docs/JUDGES.md` §3 table)

| Sample | Work item | Serial | Panel decision | Still missing in the panel | JUDGES §3 |
|---|---|---|---|---|---|
| R1 | MSD-30 | VT-10-0045 | Manufacturer claim («Claim it from Vantrel under the product warranty.») | Photo of the serial number label, Proof of purchase or invoice, Commissioning report, Monitoring data export (0 of 4 attached) | equal |
| R2 | MSD-31 | QX-50-0230 | Installer workmanship | Photos of the fault, Installer's site inspection notes, Commissioning report (0 of 3) | equal |
| R3 | MSD-32 | QX-50-0007 | Out of warranty | — (no evidence section) | equal |
| R4 | MSD-33 | AR-24-0101 | Needs information («Still needed: Whether the fault is in the product or in the installation») | — | equal |
| R5 | MSD-34 | OS-20-0815 | Out of warranty; reasons name the running panel warranty (until 2030-11-29), the installation cause and the workmanship end (2025-11-29) | — | equal |

## Things tried in the panel

- R1: ticked «Photo of the serial number label» → «1 of 4 attached»; the tick was still there after reloading the work item.
  «Draft claim pack» opened «Draft: Warranty claim: Vantrel Battery, serial VT-10-0045» with an editable Subject and Message
  (To: Vantrel warranty service; «Attached: Photo of the serial number label»; «To attach before sending:» the other three).
  The dialog has one button, «Close». There is no send button ([draf-r1.png](draf-r1.png)).
- R4: Fault cause → «Product fault» → **Manufacturer claim** «Claim it from Arunel under the product warranty.», evidence 0 of 4
  (Photos of the fault, Photo of the serial number label, Proof of purchase or invoice, String test results) ([panel-r4.png](panel-r4.png)).
- Both changes were put back afterwards so delegate item `k-3779ff24` starts from the JUDGES state: R4 cause back to «As the report
  says (not stated)» (reload: Needs information), R1 tick removed (reload: 0 of 4). The sample was **not** removed.

## Screenshots (1920×1080; profile photo hidden)

- [admin-tab.png](admin-tab.png): Settings → Apps → Sunclaim → Sample data after Load sample: «Sample data is loaded», 6 installations
  and 5 work items in project MSD, keys MSD-30 … MSD-34, «Remove sample».
- [panel-en.png](panel-en.png): MSD-30 (R1) panel, Sunclaim DEV, Manufacturer claim (75 % zoom so the whole panel fits).
- [panel-r4.png](panel-r4.png): MSD-33 (R4) with cause «Product fault».
- [draf-r1.png](draf-r1.png): R1 draft claim pack dialog.

## Gaps seen (for the builder)

1. `docs/JUDGES.md` §3 says «the Sunclaim button under the work item title». On a work item where the panel has never been opened
   there is no button with that name: the panel opens from the icon button «View app actions» (the hexagon under the title,
   ≈76,158 at 1920×1080), then the menu item «Sunclaim». The menu lists every installed app (Cutoff, Linkproof ×2, Ratchet, Sunclaim).
2. The Sample data tab says «loaded on 2026-12-18» at 07:26 MYT on 2026-12-19: the date is UTC, not the admin's time zone.
3. The draft dialog has no copy button (JUDGES: «Edit it and copy it»): copying means selecting the text by hand.
