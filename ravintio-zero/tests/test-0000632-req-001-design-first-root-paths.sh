#!/usr/bin/env bash
# Tests for feature 0000632-design-first-root-paths, req-001:
# the sentinel start action says to write design.md in a call of its own
# before any write outside plan/ and docs/, and to write each path from the
# repo root. It keeps the base text and the step 18 sentence.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== REQ-001 AC-1: the sentinel rule names design.md first ==="
assert_rule p0-start-sentinel "design.md" "call of its own" "outside \`plan/\` and \`docs/\`"

echo ""
echo "=== REQ-001 AC-2: the sentinel rule names root paths ==="
assert_rule p0-start-sentinel "repo root" "bare name" "\`cd\`"

echo ""
echo "=== REQ-001 AC-3: the sentinel rule keeps its base text ==="
assert_rule p0-start-sentinel "Write the sentinel" "Include in the discovery commit." "call of its own, before any \`plan/\` artifact"

print_summary
