#!/usr/bin/env bash
# Test: 0000653 req-004
# Rule dispatch-done-line states the field order and the Done refusal.

set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo "=== AC-1: the rule names the refusal and the field order ==="
assert_rule dispatch-done-line "class first" "tier second" "refuses" "RED:" "GREEN:"

print_summary
