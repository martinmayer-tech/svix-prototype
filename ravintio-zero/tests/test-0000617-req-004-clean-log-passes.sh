#!/usr/bin/env bash
# Test: 0000617 req-004 clean-log-passes
# The new build-log checks add no finding to the archived log of a clean step,
# and they flag the same log once its markers share one time.

set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
REPO="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel)"
CHECK="$ZERO_DIR/scripts/build-log-check.mjs"
ARCHIVED="$REPO/plan/_archive/0000583-step-temp-cleanup-after-merge-2026-11-26/build-log.md"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT
trap 'exit 129' HUP

run_check() { OUT=$(node "$CHECK" "$1" 2>&1); CODE=$?; }

echo ""
echo "=== req-004 AC-1: an archived clean log has no new finding ==="
cp "$ARCHIVED" "$TMP/clean.md"
assert_equals "yes" "$([ -s "$TMP/clean.md" ] && echo yes || echo no)" "req-004 AC-1: the archived log was copied"
run_check "$TMP/clean.md"
assert_contains "build-log-check:" "$OUT" "req-004 AC-1: the check read the log"
assert_not_contains "Batched markers" "$OUT" "req-004 AC-1: no batch finding"
assert_not_contains "Backdated RED" "$OUT" "req-004 AC-1: no backdate finding"
assert_not_contains "Early Complete" "$OUT" "req-004 AC-1: no early-complete finding"

echo ""
echo "=== req-004: the same log with markers at one time fails ==="
sed -E 's/^(- (RED|GREEN): U-00[0-9] \()[0-9T:Z-]+/\12026-11-18T09:00:00Z/' "$TMP/clean.md" > "$TMP/batched.md"
printf -- '- RED: U-009 (2026-11-18T09:00:00Z)\n- GREEN: U-009 (2026-11-18T09:00:00Z)\n- RED: U-010 (2026-11-18T09:00:00Z)\n- GREEN: U-010 (2026-11-18T09:00:00Z)\n' > "$TMP/extra.txt"
sed -i.bak "/^### P2:/r $TMP/extra.txt" "$TMP/batched.md"
run_check "$TMP/batched.md"
assert_contains "Batched markers" "$OUT" "req-004: three units at one time give a batch finding"

print_summary
