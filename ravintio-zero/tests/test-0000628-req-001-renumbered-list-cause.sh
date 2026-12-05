#!/usr/bin/env bash
# Tests for feature 0000628-scan-cause-renumbered-list, req-001:
# the test impact scan has a Renumbered list cause that names its greps,
# the scan stays at 22 lines or fewer, and the two pack trees match.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
PLAN="$ZERO_DIR/skills/ravintio-plan/SKILL.md"
REF="$ZERO_DIR/skills/ravintio-plan/references/test-impact-causes.md"

echo ""
echo "=== REQ-001 AC-1: the cause names the label and the greps ==="
assert_rule piv-cause-renumbered-list "Renumbered list" "step {n}" '^{n}\.' "fixtures"

echo ""
echo "=== REQ-001 AC-1: the plan skill still points to the reference ==="
assert_equals "yes" "$(grep -q 'references/test-impact-causes.md' "$PLAN" && echo yes || echo no)" "REQ-001 AC-1: SKILL.md names the reference"

echo ""
echo "=== REQ-001 AC-2: the scan holds 22 lines or fewer ==="
SECTION=$(awk '/^## Test impact scan/{f=1;next} /^## /{f=0} f' "$PLAN")
LINES=$( (printf '%s\n' "$SECTION"; cat "$REF") | grep -c . || true)
assert_equals "yes" "$([ "$LINES" -le 22 ] && echo yes || echo no)" "REQ-001 AC-2: the scan holds $LINES lines (cap 22)"

echo ""
echo "=== REQ-001 AC-2: the two trees match ==="
REPO="$(cd "$SCRIPT_DIR" && git rev-parse --show-toplevel)"
for rel in skills/ravintio-plan/references/test-impact-causes.md skills/ravintio-plan/SKILL.md tests/test-0000628-req-001-renumbered-list-cause.sh; do
  if cmp -s "$REPO/src/ravintio-zero/$rel" "$REPO/ravintio-zero/$rel"; then
    assert_equals "same" "same" "$rel matches in both trees"
  else
    assert_equals "same" "different" "$rel matches in both trees"
  fi
done

print_summary
