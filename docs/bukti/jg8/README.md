# A judge's own installation on the production app (JG8), 2026-12-19

Delegate item `k-f697a917`. Site: the second Jira site, app installed from the production Sharing link. Browser
automation on a desktop browser, 1920×1080. Times are Malaysia time (UTC+8), from [catatan.txt](catatan.txt) (the
delegate's notes, copied unchanged, byte for byte).

The run repeats `tests/judge-own-installation.test.ts` on the real site: same serial, same report text.

| Step | Time | What the screen showed |
|---|---|---|
| Installations tab → Register an installation: site «Judge test roof», installed 2024-12-20, one inverter, brand Quillox, serial `JUDGE-INV-7731` → **Register installation** | 23:03:13 | «Installation saved. Its serial numbers can be looked up now.»; the new row in the table |
| Work item «Inverter shows no output» with the lines `Serial number: JUDGE-INV-7731`, `Suspected cause: product defect`, `Reported on: 2026-12-20` | 23:03:55 | created |
| Open the Sunclaim panel on that work item | about 23:04 | **Manufacturer claim**, «Claim it from Quillox under the product warranty.» Product warranty until 2029-12-19 |
| Installations tab → **Edit** → install date 2011-12-20 → **Save installation** | 23:06:19 | row shows 2011-12-20 after 5.0 s |
| Reload the work item | 23:06:32 | **Out of warranty** after 12.5 s, «Neither warranty covers this fault.» Product warranty ended 2016-12-19 |
| Delete the work item, then **Remove** the installation | 23:07:00 – 23:07:40 | «Installation removed.»; only the 6 sample installations left |

**Register → removed: 4 min 27 s** (23:03:13 → 23:07:40). Typing into the form before the first click was not timed,
so the judge guide rounds up to 5 minutes. The decision followed the edited install date with no cache: the same work
item gave Manufacturer claim, then Out of warranty.

Brands, serials and sites are fictional sample data. The screenshots show no e-mail address or avatar; the Jira
sidebar lists the other apps installed on that test site.

Files: [catatan.txt](catatan.txt) · [1-installations-tab.png](1-installations-tab.png) ·
[2-panel-sebelum.png](2-panel-sebelum.png) (before the edit) · [3-panel-selepas.png](3-panel-selepas.png) (after)

| File | sha256 (first 12) |
|---|---|
| catatan.txt | 3e307e72591e |
| 1-installations-tab.png | c9af7814caa6 |
| 2-panel-sebelum.png | c9d5fb7c6904 |
| 3-panel-selepas.png | 545fb7b4e754 |
