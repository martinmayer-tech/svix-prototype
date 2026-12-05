#!/usr/bin/env bash
# Tests for feature 0000622, REQ-003: the watcher reads only the running step's own build log.
#
# Each case builds a repo with a chart, a held lock, and an archived build log of another
# feature. The watcher runs with --once and prints one heartbeat.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

WATCH="$SCRIPT_DIR/../scripts/initiative-watch.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.com GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.com

# make_repo <name> <archive feature id>: a chart with step 1 at position 1, a held lock, one step
# log, and an archived build log at P4 for the given feature id.
make_repo() {
  local d="$WORK/$1"
  mkdir -p "$d/plan/current-initiative" "$d/plan/_archive/$2-2026-01-01" "$d/plan/.initiative-logs"
  {
    printf '# Initiative: demo\n\n**Branch:** initiative/0000050-demo\n**Status:** active\n**Position:** 1\n**Concurrency:** 2\n\n## Steps\n\n'
    printf '| Step | Feature id | Title | Bump | Version | Status | Lane | After |\n'
    printf '|------|------------|-------|------|---------|--------|------|-------|\n'
    printf '| 1 | 0000051-s1 | Step 1 | minor | | pending | a | |\n'
  } > "$d/plan/current-initiative/initiative.md"
  printf '### P4: Ship\nI-D Advance: Complete: step 5 done\n' > "$d/plan/_archive/$2-2026-01-01/build-log.md"
  printf '{"type":"system"}\n' > "$d/plan/.initiative-logs/step-1.log"
  : > "$d/plan/.initiative-runner.lock"
  git -C "$d" init -q
  git -C "$d" add -A
  git -C "$d" commit -q -m "first commit"
  echo "$d"
}

watch() {
  OUT="$(node "$WATCH" --root "$1" --once 2>&1)"
  CODE=$?
}

heartbeat() { printf '%s\n' "$OUT" | grep 'I-C Run: heartbeat:'; }

echo ""
echo "=== REQ-003 AC-1: a running step with no worktree log prints no phase ==="
R="$(make_repo conc 0000999-old)"
mkdir -p "$R/plan/.initiative-control/step-1"
printf '999999\n' > "$R/plan/.initiative-control/step-1/running"
watch "$R"
assert_exit_zero "$CODE" "AC-1: exits 0"
assert_contains "heartbeat: step 1: no build log yet" "$(heartbeat)" "AC-1: says there is no build log yet"
assert_not_contains "phase" "$(heartbeat)" "AC-1: names no phase"
assert_not_contains "P4" "$OUT" "AC-1: shows nothing from the archived log"

echo ""
echo "=== REQ-003 AC-2: a worktree log gives its phase ==="
mkdir -p "$R/plan/.initiative-worktrees/step-1/plan/current"
printf '### P1: Plan\n' > "$R/plan/.initiative-worktrees/step-1/plan/current/build-log.md"
watch "$R"
assert_contains "heartbeat: step 1, phase P1" "$(heartbeat)" "AC-2: names phase P1"
assert_not_contains "no build log yet" "$(heartbeat)" "AC-2: does not claim a missing log"

echo ""
echo "=== REQ-003 AC-3: the serial path skips an archived log of another feature ==="
R="$(make_repo serial-other 0000999-old)"
watch "$R"
assert_contains "no build log yet" "$(heartbeat)" "AC-3: says there is no build log yet"
assert_not_contains "phase" "$(heartbeat)" "AC-3: names no phase"
assert_not_contains "P4" "$OUT" "AC-3: shows nothing from the archived log"

echo ""
echo "=== REQ-003 AC-3: the serial path reads an archived log of the same feature ==="
R="$(make_repo serial-same 0000051-s1)"
watch "$R"
assert_contains "phase P4" "$(heartbeat)" "AC-3: reads the archived log of the step feature"

print_summary
