#!/usr/bin/env bash
# Tests for feature 0000614-step-temp-variable, REQ-004: the standards, the implement skill, and
# ADR-0352 name RAVINTIO_STEP_TMP, because Claude Code's Bash tool replaces TMPDIR (0000608).

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== REQ-004 AC-1: the testing standards and the implement skill name the variable ==="
assert_rule scratch-under-tmpdir 'RAVINTIO_STEP_TMP' '$TMPDIR' 'EXIT'
SKILL="$SCRIPT_DIR/../skills/ravintio-implement/SKILL.md"
assert_contains 'RAVINTIO_STEP_TMP' "$(cat "$SKILL")" "REQ-004 AC-1: the implement skill names RAVINTIO_STEP_TMP"

echo ""
echo "=== REQ-004 AC-2: the driver rule and ADR-0352 name the variable ==="
assert_rule driver-private-step-temp 'RAVINTIO_STEP_TMP' 'TMPDIR' 'GIT_CEILING_DIRECTORIES'
ROOT="$(repo_root "$SCRIPT_DIR")"
ADR="$(cat "$ROOT"/docs/adr/0352-*.md 2>/dev/null)"
assert_contains 'RAVINTIO_STEP_TMP' "$ADR" "REQ-004 AC-2: ADR-0352 names RAVINTIO_STEP_TMP"
assert_contains '0000614' "$ADR" "REQ-004 AC-2: ADR-0352 names the revising feature"

print_summary
