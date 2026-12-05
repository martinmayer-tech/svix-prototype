#!/usr/bin/env bash
# Tests for feature 0000620-scan-cause-anchor-edits, req-001 and req-002:
# the test impact scan has an Anchor edit cause, the plan skill points to it,
# and the suites that cap the scan size allow its line.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
PLAN="$ZERO_DIR/skills/ravintio-plan/SKILL.md"
REF="$ZERO_DIR/skills/ravintio-plan/references/test-impact-causes.md"

echo ""
echo "=== REQ-001 AC-1: the cause names the label and the three greps ==="
assert_rule piv-cause-anchor-edit "Anchor edit" "wc -c" "setup" "assert_"

echo ""
echo "=== REQ-002 AC-1: the plan skill points to the reference that holds the cause ==="
assert_equals "yes" "$(grep -q 'references/test-impact-causes.md' "$PLAN" && echo yes || echo no)" "REQ-002 AC-1: SKILL.md names the reference"
assert_equals "yes" "$(grep -q 'Anchor edit' "$REF" && echo yes || echo no)" "REQ-002 AC-1: the reference names the cause"

echo ""
echo "=== REQ-002 AC-2: the scan holds 22 lines and each cap suite allows 22 ==="
SECTION=$(awk '/^## Test impact scan/{f=1;next} /^## /{f=0} f' "$PLAN")
SCAN=$(printf '%s\n' "$SECTION"; cat "$REF")
LINES=$(printf '%s\n' "$SCAN" | grep -c . || true)
assert_equals "yes" "$([ "$LINES" -le 22 ] && echo yes || echo no)" "REQ-002 AC-2: the scan holds $LINES lines (cap 22)"
for suite in 0000383-req-001-005-test-impact-causes 0000567-req-001-002-size-cap-frozen-lines 0000568-req-001-prose-rewrite-cause 0000569-req-001-pack-content-cause 0000570-req-001-sibling-copy-line 0000571-req-001-skill-wide-grep-pin 0000577-req-001-diff-reader-cause; do
  assert_equals "yes" "$(grep -q 'le 22' "$SCRIPT_DIR/test-$suite.sh" && echo yes || echo no)" "REQ-002 AC-2: test-$suite.sh caps the scan at 22"
done

echo ""
echo "=== REQ-001 AC-2 and REQ-002 AC-3: the two trees match ==="
REPO="$(cd "$SCRIPT_DIR" && git rev-parse --show-toplevel)"
for rel in skills/ravintio-plan/references/test-impact-causes.md tests/test-0000620-req-001-002-anchor-edit-cause.sh tests/helpers/anchor-conversions.txt; do
  if cmp -s "$REPO/src/ravintio-zero/$rel" "$REPO/ravintio-zero/$rel"; then
    assert_equals "same" "same" "$rel matches in both trees"
  else
    assert_equals "same" "different" "$rel matches in both trees"
  fi
done

print_summary
