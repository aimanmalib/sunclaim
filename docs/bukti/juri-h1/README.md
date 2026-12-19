# Judge run on a second site (J2), 2026-12-19 00:10–00:21 UTC

Delegate item `k-f419ff67`. Site: a second Jira site (en_GB) where Sunclaim was **not** installed before the run.
App: production, installed from the Sharing installation link. Browser automation on a desktop browser, 1920×1080;
its clicks are 10–15 s apart, slower than a person. Times are UTC, from [catatan.txt](catatan.txt) (the delegate's notes,
copied unchanged except line 4, where a host file path was replaced by a description before the repository goes public).

| Step | Time | Elapsed |
|---|---|---|
| Open installation link → "Success, this app was installed!" | 00:10:24.7 → 00:11:56.4 | 1 min 32 s |
| Settings → Apps → Sunclaim → Sample data → Load sample → "Sample loaded" | → 00:13:29.8 | 1 min 33 s |
| Open R1 → panel shows the decision | 00:13:49 → about 00:16:20 | about 2 min 30 s, of which about 2 min 10 s was looking for the panel button |
| **Installation link → R1 decision** | | **about 5 min 55 s** (upper bound 7 min 26 s) |
| Panel opened → decision on screen, R3 / R4 / R5 | | 3.9 s / 5.4 s / 5.6 s |

Decisions: **5 of 5** equal the `docs/JUDGES.md` §3 table: R1 Manufacturer claim, R2 Installer workmanship,
R3 Out of warranty, R4 Needs information (still needed: whether the fault is in the product or in the installation),
R5 Out of warranty.

## Findings and fixes

1. **Where the panel opens.** On this site there was no Sunclaim button below the work item title: four other apps with
   a panel are installed, so Jira groups them under the **View app actions** icon (a grid) next to the title. On the
   first site the button was below the title. `docs/JUDGES.md`, `docs/SUBMISSION.md` and both READMEs now describe both
   places.
2. **Default project for the sample.** The Sample data tab selected the first project in the list, a business project;
   the delegate switched to the software project by hand. The tab now selects the first software project (ADR 0024).
3. Once opened, the panel stays on that work item; each other work item needs it opened once.

Files: [catatan.txt](catatan.txt) · [install.png](install.png) · [sample-tab.png](sample-tab.png) ·
[panel-r1.png](panel-r1.png) · [panel-r4.png](panel-r4.png)
