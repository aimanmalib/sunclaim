# Live Rovo recordings (JG10)

<!-- Generated from video/clips.json by `node scripts/semak-rakaman.mjs --doc`; edit the JSON, not this file. -->

Screen recordings of the Sunclaim agent on `one-atlas-asus.atlassian.net` (the **production** app) replace still pictures in the
demo film. Each clip is cut to its slot; a longer recording is sped up to at most
3× and never slowed down. Together the kept parts last 20 to 45 s.

| Clip | What it shows | Film slot | Replaces |
|---|---|---|---|
| `r1-rovo-route.mp4` | Rovo chat: whose warranty covers R1 | 67.5–72.6 s (5.1 s) | `08-rovo-r1.png` |
| `r2-rovo-evidence.mp4` | Rovo chat: missing evidence for R4 | 72.6–77.5 s (4.9 s) | `09-rovo-r4.png` |
| `r3-assign-confirm.mp4` | Work item assigned to Sunclaim: the agent decides, a person is asked to confirm | 77.5–86.4 s (8.9 s) | `10-assigned.png`, `11-comment.png` |

## Rules for every clip

- The production app only: agent «Sunclaim» with no development label beside its name (production = purple icon).
- Screen recording of the browser page area, exactly 1920 × 1080, 24 to 60 frames per second, no sound track (MP4).
- Light theme, Jira language English, browser zoom 125 %.
- Left sidebar collapsed (it names other apps). No notification, e-mail address, avatar photo or personal name in view.
- Mouse pointer visible; move it calmly to what is pressed and leave it still while the agent answers.
- Use the sample loaded in project MSD (write the R1, R2 and R4 keys in catatan.txt). Never edit a recording.
- If the screen says something other than the words below, record it as it is and write down what it says.
- Each recording lasts 3 to 120 s.

## Clips

### `r1-rovo-route.mp4`

1. Open Rovo chat and choose the agent «Sunclaim».
2. Start recording. Type «Whose warranty covers <R1 key>?» and send.
3. Stop recording 2 seconds after the full answer is shown.

Must be readable: «the R1 key» · «Manufacturer claim»

### `r2-rovo-evidence.mp4`

1. In the same chat, start recording.
2. Type «What evidence is missing before we can claim <R4 key>?» and send.
3. Stop recording 2 seconds after the full answer is shown.

Must be readable: «the R4 key» · «the list of what is missing»

### `r3-assign-confirm.mp4`

1. Open R2 «Water inside the DC isolator after heavy rain». Start recording.
2. Assign R2 to «Sunclaim» and wait for the agent's reply in Agent sessions.
3. Answer «yes» in «Tell Sunclaim what to do…»; Rovo shows the «Please review» card.
4. Press «Confirm selected» (the person's step), go back to R2 and scroll to the new comment.
5. Stop recording 2 seconds after the comment is in view. Waiting time is cut later with «bahagian=».

Must be readable: «Please review» · «Confirm selected»

Cut from the film: 3.8–10 s of the recording (Jira's agent picker is open and lists other apps and a third-party trademark; the film keeps the agent's reply, not the picker).

## Notes file

catatan.txt beside the clips: one line per clip, «<file> · <UTC time> · bahagian=<from>-<to>[,<from>-<to>…] · <what the screen showed>». «bahagian=» (seconds in the recording) marks the parts the film keeps, in order; without it the whole clip is kept.

## Check and cut

```
node scripts/semak-rakaman.mjs <folder>            # exit 0 = every clip fits
node scripts/semak-rakaman.mjs <folder> --potong   # writes video/assets/clips/<id>.mp4
```
