#!/usr/bin/env bash
# Tests for feature 0000626-background-suite-timeout, req-002:
# the P3 clean-clone rule names a background timeout of 7200000
# and keeps its OS gap sentence.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== REQ-002 AC-1: the clean-clone rule names the timeout ==="
assert_rule p3-clean-clone "background" "timeout" "7200000"

echo ""
echo "=== REQ-002 AC-2: the clean-clone rule keeps its OS gap sentence ==="
assert_rule p3-clean-clone "OS gap:" "build log"

print_summary
