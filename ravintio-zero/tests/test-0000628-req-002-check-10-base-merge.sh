#!/usr/bin/env bash
# Test: 0000628 req-002 check-10-base-merge
# build-log-check.mjs check 10 ignores a commit that reaches the branch through
# a merge of the base branch, and still fails a step's own early artifact commit.

set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
CHECK="$ZERO_DIR/scripts/build-log-check.mjs"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

commit_at() { (cd "$1" && git add -A && GIT_AUTHOR_DATE="$2" GIT_COMMITTER_DATE="$2" \
  git -c user.email=t@example.com -c user.name=t -c commit.gpgsign=false -c core.hooksPath=/dev/null commit -q -m "$3"); }
merge_at() { (cd "$1" && GIT_AUTHOR_DATE="$2" GIT_COMMITTER_DATE="$2" \
  git -c user.email=t@example.com -c user.name=t -c commit.gpgsign=false -c core.hooksPath=/dev/null merge -q --no-ff -m "merge base" base); }

write_log() {
  printf '# Build Log\n\n## Phase Log\n\n### P2: Implement\n\n| Field | Value |\n|-------|-------|\n| Start | `2026-11-10T12:10:00Z` |\n| End | `2026-11-10T12:30:00Z` |\n| Wall clock | `20` |\n\nComplete: P2 (2026-11-10T12:30:00Z)\n' > "$1"
}

# world <name> <own-early yes|no>: base commit at 12:01, log added at 12:05
# (or 12:00 with an own code commit at 12:02), own code commit at 12:20, merge at 12:25.
world() {
  local r="$TMP/$1"
  mkdir -p "$r/plan/current"
  git -C "$r" init -q -b base
  printf 'root\n' > "$r/README.md"
  commit_at "$r" 2026-11-10T11:00:00Z "root"
  git -C "$r" checkout -q -b step
  if [ "$2" = yes ]; then
    write_log "$r/plan/current/build-log.md"
    commit_at "$r" 2026-11-10T12:00:00Z "add the log"
    printf 'own\n' > "$r/own-early.js"
    commit_at "$r" 2026-11-10T12:02:00Z "own early code"
  fi
  git -C "$r" checkout -q base
  printf 'base\n' > "$r/base-change.js"
  commit_at "$r" 2026-11-10T12:01:00Z "base change"
  git -C "$r" checkout -q step
  if [ "$2" = no ]; then
    write_log "$r/plan/current/build-log.md"
    commit_at "$r" 2026-11-10T12:05:00Z "add the log"
  fi
  printf 'own\n' > "$r/own-late.js"
  commit_at "$r" 2026-11-10T12:20:00Z "own late code"
  merge_at "$r" 2026-11-10T12:25:00Z
}
run_check() { OUT=$(node "$CHECK" "$1/plan/current/build-log.md" 2>&1); CODE=$?; }

echo "=== AC-1: a merged base commit dated before the P2 start passes ==="
world merged no
run_check "$TMP/merged"
assert_not_contains "first artifact commit" "$OUT" "AC-1: the merged base commit gives no check 10 finding"

echo "=== AC-2: the step's own early artifact commit still fails ==="
world own yes
run_check "$TMP/own"
assert_contains "P2: Start" "$OUT" "AC-2: the finding names P2"
assert_contains "first artifact commit" "$OUT" "AC-2: the finding names the first artifact commit"

print_summary
