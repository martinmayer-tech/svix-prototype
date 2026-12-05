#!/usr/bin/env bash
# Tests for feature 0000635-commit-p3-reports, req-002:
# the validate skill commits each P3 report as it lands and logs the P3 block.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
SKILL="$ZERO_DIR/skills/ravintio-validate-and-accept/SKILL.md"

echo ""
echo "=== req-002 AC-1: the rule names the reports ==="
assert_rule p3-commit-reports "verification-report.md" "security-report.md" "acceptance-evidence.md"

echo ""
echo "=== req-002 AC-2: the rule orders the steps ==="
assert_rule p3-commit-reports "explicit path" "### P3: Validate and Accept" "first report"

echo ""
echo "=== req-002 AC-3: the skill stays within its cap ==="
LINES=$(wc -l < "$SKILL" | tr -d ' ')
assert_equals "yes" "$([ "$LINES" -le 200 ] && echo yes || echo no)" "AC-3: the skill holds $LINES lines, at most 200"

print_summary
