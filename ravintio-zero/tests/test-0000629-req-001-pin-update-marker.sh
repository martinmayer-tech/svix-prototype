#!/usr/bin/env bash
# Tests for feature 0000629-pin-update-marker, req-001: build-log-check.mjs
# passes a "Pin update:" line with no postmortem when the plan names the suite.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

CHECK="$SCRIPT_DIR/../scripts/build-log-check.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cd "$WORK" || exit 1

DAY="2026-10-28"
block() {
  printf '### P%s: %s\n\n| Field | Value |\n|-------|-------|\n| Start | `%s` |\n| End | `%s` |\n| Wall clock | `%s` |\n\n' "$1" "$2" "$3" "$4" "$5"
  printf '%s\n\nComplete: P%s (%s)\n\n' "$6" "$1" "$4"
}
# log FILE EXTRA_LINES: five blocks, EXTRA_LINES go in the P2 block.
log() {
  {
    printf '# Build Log\n\n## Phase Log\n\n'
    block 0 Discovery "${DAY}T12:00:00Z" "${DAY}T12:03:00Z" 3 ""
    block 1 Plan "${DAY}T12:03:00Z" "${DAY}T12:10:00Z" 7 ""
    block 2 Implement "${DAY}T12:10:00Z" "${DAY}T12:30:00Z" 20 "$2"
    block 3 "Validate and Accept" "${DAY}T12:30:00Z" "${DAY}T12:40:00Z" 10 ""
    block 4 Ship "${DAY}T12:40:00Z" "${DAY}T12:45:00Z" 5 ""
    printf '## Summary\n\n| Metric | Value |\n|--------|-------|\n| Total wall clock | `45` |\n'
  } > "$1"
}
run_check() { OUT=$(node "$CHECK" "$1" 2>&1); CODE=$?; }

PIN='Pin update: test-0000100-req-001-old-wording.sh: the step edits the pinned line (2026-10-28T12:25:00Z)'

echo ""
echo "=== req-001 AC-1: a Pin update line for a suite the plan names passes ==="
printf '## Test impact\n\n| Cause | Test | Unit |\n|---|---|---|\n| Prose rewrite | `test-0000100-req-001-old-wording.sh` | U-001 |\n' > execution-plan.md
log named.md "$PIN"
run_check named.md
assert_equals "0" "$CODE" "req-001 AC-1: exit 0 with no Postmortem line"

echo ""
echo "=== req-001 AC-2: a Pin update line for a suite the plan does not name fails ==="
printf '## Test impact\n\nnone found\n' > execution-plan.md
log unnamed.md "$PIN"
run_check unnamed.md
assert_equals "1" "$CODE" "req-001 AC-2: exit 1 when the plan omits the suite"
assert_contains "test-0000100-req-001-old-wording.sh" "$OUT" "req-001 AC-2: the finding names the suite"
rm execution-plan.md
run_check unnamed.md
assert_equals "1" "$CODE" "req-001 AC-2: exit 1 when the plan does not exist"

echo ""
echo "=== req-001 AC-3: a Rework line still needs a postmortem ==="
printf '## Test impact\n\n`test-0000100-req-001-old-wording.sh`\n' > execution-plan.md
log rework.md "Rework: REQ-002: x (2026-10-28T12:25:00Z)"
run_check rework.md
assert_equals "1" "$CODE" "req-001 AC-3: exit 1 for a Rework line with no Postmortem line"
assert_contains "REQ-002" "$OUT" "req-001 AC-3: the finding names REQ-002"

print_summary
