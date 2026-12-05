#!/usr/bin/env bash
# Tests for feature 0000631-sentinel-own-call, req-001:
# the sentinel start action says to write the sentinel in a call of its own,
# before any plan artifact, and keeps its base text.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== REQ-001 AC-1: the sentinel rule names its own call ==="
assert_rule p0-start-sentinel "call of its own" "before any \`plan/\` artifact" "gate-write"

echo ""
echo "=== REQ-001 AC-2: the sentinel rule keeps its base text ==="
assert_rule p0-start-sentinel "Write the sentinel" "Include in the discovery commit."

print_summary
