#!/usr/bin/env bash
# Tests for feature 0000627-plan-names-both-test-trees, req-001:
# the new test file cause tells the plan to list the src/ravintio-zero/tests/ copy,
# keeps its labels, and leaves the scan at 22 lines or fewer.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
PLAN="$ZERO_DIR/skills/ravintio-plan/SKILL.md"
REF="$ZERO_DIR/skills/ravintio-plan/references/test-impact-causes.md"

echo ""
echo "=== REQ-001 AC-1: the cause names the source copy ==="
assert_rule piv-cause-new-test-file "src/ravintio-zero/tests/" "sync-installed.mjs" "second write target"

echo ""
echo "=== REQ-001 AC-1: the cause keeps its labels and greps ==="
assert_rule piv-cause-new-test-file "New test file" "Non-suite file" "test-0000164-req-008" "run-tests.sh" "run-tests.ps1"

echo ""
echo "=== REQ-001 AC-2: the scan holds 22 lines or fewer ==="
SECTION=$(awk '/^## Test impact scan/{f=1;next} /^## /{f=0} f' "$PLAN")
LINES=$( (printf '%s\n' "$SECTION"; cat "$REF") | grep -c . || true)
assert_equals "yes" "$([ "$LINES" -le 22 ] && echo yes || echo no)" "REQ-001 AC-2: the scan holds $LINES lines (cap 22)"

echo ""
echo "=== REQ-001 AC-2: the two trees match ==="
REPO="$(cd "$SCRIPT_DIR" && git rev-parse --show-toplevel)"
for rel in skills/ravintio-plan/references/test-impact-causes.md tests/test-0000627-req-001-new-test-source-copy.sh; do
  if cmp -s "$REPO/src/ravintio-zero/$rel" "$REPO/ravintio-zero/$rel"; then
    assert_equals "same" "same" "$rel matches in both trees"
  else
    assert_equals "same" "different" "$rel matches in both trees"
  fi
done

print_summary
