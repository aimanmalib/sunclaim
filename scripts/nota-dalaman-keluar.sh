#!/usr/bin/env bash
# Take the internal working notes (CLAUDE.md, NEXT.md) out of git before the repository is made public (ADR 0027).
# The files move to a folder outside the repository and a symlink stays in their place, so local tools still read them;
# git stops tracking them (history is not rewritten). `--undur` puts them back under git.
#   bash scripts/nota-dalaman-keluar.sh [--undur] [--dest DIR]
set -euo pipefail
unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE
FILES=(CLAUDE.md NEXT.md)
dest="${NOTA_DALAMAN_DEST:-$HOME/ops/autopilot/projek/sunclaim/nota-repo}"
undur=0
while [ $# -gt 0 ]; do
  case "$1" in
    --undur) undur=1 ;;
    --dest) dest="$2"; shift ;;
    *) echo "unknown argument: $1" >&2; exit 2 ;;
  esac
  shift
done
root="$(git rev-parse --show-toplevel)"
cd "$root"
exclude="$(git rev-parse --git-path info/exclude)"
git diff --cached --quiet || { echo "the index has staged changes; commit them first" >&2; exit 1; }
for f in "${FILES[@]}"; do
  [ -L "$f" ] || git diff --quiet -- "$f" || { echo "$f has uncommitted changes; commit first" >&2; exit 1; }
done

if [ "$undur" = 1 ]; then
  for f in "${FILES[@]}"; do
    if [ -L "$f" ]; then rm "$f"; cp "$dest/$f" "$f"; fi
    grep -vxF "/$f" "$exclude" > "$exclude.tmp" || true
    mv "$exclude.tmp" "$exclude"
    git add -- "$f"
  done
  git commit -q -m "docs: internal notes tracked again (ADR 0027 rollback)"
  echo "notes tracked again"
  exit 0
fi

mkdir -p "$dest"
moved=()
for f in "${FILES[@]}"; do
  git ls-files --error-unmatch -- "$f" >/dev/null 2>&1 || continue
  cp "$f" "$dest/$f"
  git rm -q --cached -- "$f"
  rm "$f"
  ln -s "$dest/$f" "$f"
  grep -qxF "/$f" "$exclude" 2>/dev/null || echo "/$f" >> "$exclude"
  moved+=("$f")
done
[ ${#moved[@]} -gt 0 ] || { echo "notes already out of git"; exit 0; }
git commit -q -m "docs: internal notes out of git before the repository is public (ADR 0027)"   # index holds only the removals
echo "moved out of git: ${moved[*]} -> $dest"
