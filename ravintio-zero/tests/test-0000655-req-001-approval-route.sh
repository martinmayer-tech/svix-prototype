#!/usr/bin/env bash
# Tests for feature 0000655-route-approval-to-stopped-step, REQ-001 and REQ-002:
# the roadmap standards name the approval route, and the initiative skill forbids
# an uncommitted approval in a step worktree.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SKILL="$SCRIPT_DIR/../skills/ravintio-initiative/SKILL.md"

echo ""
echo "=== REQ-001 AC-1: the route and the one commit ==="
assert_rule rm-approval-route "feat/" "step worktree" "before the restart" "proposal status change" "Resolved:"

echo ""
echo "=== REQ-001 AC-2: a PR does not deliver an approval ==="
assert_rule rm-approval-route "PR into the initiative branch" "does not deliver"

echo ""
echo "=== REQ-001 AC-3: a failed commit stops the restart ==="
assert_rule rm-approval-route "git error" "does not restart"

echo ""
echo "=== REQ-002 AC-1: the skill forbids an uncommitted approval ==="
assert_rule rm-ini-stops "approval" "feat/" "uncommitted" "before the restart"

echo ""
echo "=== REQ-002 AC-2: the skill stays under 120 lines ==="
LINES=$(wc -l < "$SKILL" | tr -d ' ')
[ "$LINES" -lt 120 ] && R=ok || R=long
assert_equals "ok" "$R" "REQ-002: skill has $LINES lines"

print_summary
