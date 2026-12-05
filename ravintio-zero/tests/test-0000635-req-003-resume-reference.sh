#!/usr/bin/env bash
# Tests for feature 0000635-commit-p3-reports, req-003:
# the resume reference and the architecture overview name the finding.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
REF="$ZERO_DIR/skills/ravintio-orchestrator/references/orchestrator-resume-detection.md"
OVERVIEW="$ZERO_DIR/../docs/architecture-overview.md"
FINDING="untracked P3 report: no P3 block"

echo ""
echo "=== req-003 AC-1: the table row ==="
ROW="$(grep -F 'last phase: P{n}' "$REF" | head -1)"
assert_contains "$FINDING" "$ROW" "AC-1: the check 12 row holds the finding"
assert_contains "| 12 |" "$ROW" "AC-1: the row is the check 12 row"

echo ""
echo "=== req-003 AC-2: the check text ==="
assert_rule resume-open "explicit path" "### P3: Validate and Accept"

echo ""
echo "=== req-003 AC-3: the docs ==="
if [ -f "$OVERVIEW" ]; then
  assert_contains "$FINDING" "$(grep -F 'Resume findings' -A2 "$OVERVIEW")" "AC-3: the overview names the finding"
else
  echo "  SKIP: no docs/architecture-overview.md in this tree"
fi

print_summary
