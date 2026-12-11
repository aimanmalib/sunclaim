#!/usr/bin/env bash
# Roll the Forge app back to the commit tagged forge-<env>-sebelum, deploying from a temporary worktree.
# Tags are kept by scripts/forge-deploy.sh.
# Usage: scripts/forge-undur.sh <development|staging|production>
# Needs Forge credentials in the environment (never stored in the repo).
set -euo pipefail
env="${1:?usage: forge-undur.sh <environment>}"
case "$env" in development|staging|production) ;; *) echo "unknown environment: $env" >&2; exit 2;; esac
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
tag="forge-${env}-sebelum"
git -C "$root" rev-parse -q --verify "refs/tags/$tag" >/dev/null || { echo "tag $tag not found" >&2; exit 1; }
work="$(mktemp -d)"
trap 'git -C "$root" worktree remove --force "$work" 2>/dev/null || rm -rf "$work"' EXIT
git -C "$root" worktree add --detach "$work" "$tag" >/dev/null
cd "$work"
npm ci --no-audit --no-fund
npx forge deploy -e "$env" --non-interactive
echo "forge-undur: $env deployed from $tag ($(git rev-parse --short HEAD))"
