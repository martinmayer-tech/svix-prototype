#!/usr/bin/env bash
# Tests for feature 0000622, REQ-001: the driver fast-forwards a reused step worktree onto the
# initiative ref when the step holds no commits of its own.
#
# Each case builds a real repo with a bare origin and a stub claude. The stub records the head of
# the worktree it starts in. A running file with no ready file makes the driver restart the step.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

DRIVER="$SCRIPT_DIR/../scripts/initiative-run.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
source "$SCRIPT_DIR/helpers/scheduler-fixture.sh"

yes_no() { [ -e "$1" ] && echo yes || echo no; }

# cut_worktree <root>: cuts the step 1 worktree at the current tip and marks the step as running.
cut_worktree() {
  WT="$1/plan/.initiative-worktrees/step-1"
  git -C "$1" worktree add -q --no-track -b feat/0000051-s1 "$WT" "$(git -C "$1" rev-parse HEAD)"
  mkdir -p "$1/plan/.initiative-control/step-1"
  printf '999999\n' > "$1/plan/.initiative-control/step-1/running"
}

# restart_case <name>: builds a repo with a step 1 worktree, then moves the initiative branch on
# origin by one commit. Sets R, S, WT, and NEW.
restart_case() {
  R="$(make_repo "$1" 1 '1||')"
  S="$(dirname "$R")/stub"
  cut_worktree "$R"
  printf 'chart edit\n' > "$R/late-chart-edit.txt"
  git -C "$R" add late-chart-edit.txt
  git -C "$R" commit -q -m "late chart edit"
  git -C "$R" push -q origin "$BRANCH_NAME"
  NEW="$(git -C "$R" rev-parse HEAD)"
}

echo ""
echo "=== REQ-001 AC-1: a stale worktree moves to the initiative ref ==="
restart_case stale
run_sched "$R"
assert_equals "0" "$CODE" "AC-1: driver exits 0"
assert_equals "$NEW" "$(stub_env "$R" 1 head)" "AC-1: the session starts on the initiative ref"
assert_contains "I-C Run: Refreshed: step 1 worktree moved to the initiative branch" "$OUT" "AC-1: prints a Refreshed line"
assert_equals "1" "$(printf '%s\n' "$OUT" | grep -c 'Refreshed:')" "AC-1: prints the line once"

echo ""
echo "=== REQ-001 AC-2: a worktree with commits of its own stays ==="
restart_case own
printf 'own work\n' > "$WT/own.txt"
git -C "$WT" add own.txt
git -C "$WT" commit -q -m "own work"
OWN="$(git -C "$WT" rev-parse HEAD)"
run_sched "$R"
assert_equals "$OWN" "$(stub_env "$R" 1 head)" "AC-2: the head stays on the step commit"
assert_not_contains "Refreshed:" "$OUT" "AC-2: prints no Refreshed line"

echo ""
echo "=== REQ-001: a worktree already on the ref prints nothing ==="
R="$(make_repo current 1 '1||')"
cut_worktree "$R"
run_sched "$R"
assert_equals "0" "$CODE" "current: driver exits 0"
assert_not_contains "Refreshed:" "$OUT" "current: prints no Refreshed line"

echo ""
echo "=== REQ-001 AC-3: a refused fast-forward stops the run ==="
restart_case refused
printf 'untracked\n' > "$WT/late-chart-edit.txt"
run_sched "$R"
assert_equals "1" "$CODE" "AC-3: driver exits 1"
assert_contains "I-C Run: Blocked: step 1 worktree could not move to the initiative branch" "$OUT" "AC-3: names the step"
assert_equals "no" "$(yes_no "$S/1.started")" "AC-3: no session started"

print_summary
