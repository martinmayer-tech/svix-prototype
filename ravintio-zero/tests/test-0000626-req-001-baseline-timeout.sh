#!/usr/bin/env bash
# Tests for feature 0000626-background-suite-timeout, req-001:
# the P0 baseline start action names a background timeout of 7200000
# and keeps its wait text.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== REQ-001 AC-1: the baseline rule names the timeout ==="
assert_rule p0-start-baseline "background" "timeout" "7200000"

echo ""
echo "=== REQ-001 AC-2: the baseline rule keeps its wait text ==="
assert_rule p0-start-baseline "end marker" "process id" "pgrep -f"

print_summary
