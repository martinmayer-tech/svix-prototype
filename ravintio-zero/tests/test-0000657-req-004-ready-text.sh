#!/usr/bin/env bash
# Tests for feature 0000657-retrospective-in-every-step, req-004: ship and I-D Advance name
# ready as the last action and Blocked for a failed read-back.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== req-004 AC-1: ship text ==="
assert_rule rm-ship-initiative-ready "last action" "read-back" "Blocked:"

echo ""
echo "=== req-004 AC-2: standards text ==="
assert_rule rm-advance-ready "last action" "read-back" "Blocked:"
assert_rule rm-advance-ready-line "I-D Advance: Ready: PR #{n}"

print_summary
