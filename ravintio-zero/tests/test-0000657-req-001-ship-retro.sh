#!/usr/bin/env bash
# Tests for feature 0000657-retrospective-in-every-step, req-001: ship writes a retrospective
# in every initiative step.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== req-001 AC-1: an initiative step needs a record ==="
assert_rule rm-ship-retro "initiative step" "Blocked:" "plan/retrospectives/"

echo ""
echo "=== req-001 AC-2: none needs a reason outside an initiative ==="
assert_rule rm-ship-retro "Retrospective: none ({reason})" "outside an initiative" "never block"

print_summary
