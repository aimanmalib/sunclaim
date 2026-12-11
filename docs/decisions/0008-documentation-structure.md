# 0008 — Documentation structure

- Status: accepted
- Date: 2026-12-11

## Decision
- Decisions are short English records in `docs/decisions/NNNN-title.md`, numbered in order; a later record that replaces an earlier
  one says `Supersedes: NNNN` and the earlier file is not edited.
- Planning documents used to scope the project are kept outside version control (ignored paths in `.gitignore`, committed before
  anything else). Where they changed the plan, the change shows up as a decision record here.
- Measurements live in `docs/P0.md`; live evidence (logs, screenshots) in `docs/bukti/`; sources for any factual claim in
  `docs/SOURCES.md`; the judges' guide in `docs/JUDGES.md`.
- `README.md` is for users and judges; `CLAUDE.md` holds working rules for coding agents; `NEXT.md` holds the single next step.

## Consequences
Every claim in public text must trace to `docs/SOURCES.md` or a measurement in `docs/P0.md`.
