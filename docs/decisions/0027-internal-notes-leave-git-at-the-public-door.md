# 0027: Internal working notes leave git in one step, just before the repository is made public

- Status: accepted
- Date: 2026-12-19

## Context
Two checks disagree about `CLAUDE.md` and `NEXT.md`. The README check and the step that makes the repository public
flag both files as internal working notes that must not be tracked in a public repository. The project's build gate
still requires both files in every commit made during the build. Each check is correct for its own period: the gate
covers the build, and the public step comes once the build is finished.

## Decision
- Both files stay tracked while the build runs, so every build commit still passes the project gate.
- `scripts/nota-dalaman-keluar.sh` takes them out in one commit when the repository is about to become public. It
  copies each file to a folder outside the repository, replaces it with a symlink, adds it to `.git/info/exclude`, and
  stops tracking it with `git rm --cached`. History is not rewritten and nothing is force-pushed.
- The script runs only after the project gate accepts notes that are out of git. Until then it is not run, so no
  commit breaks the gate.
- The script refuses to run when the index has staged changes or the notes have uncommitted edits, and a second run
  does nothing.

## Rollback
`bash scripts/nota-dalaman-keluar.sh --undur` copies the notes back, removes the exclude lines and commits them again.
