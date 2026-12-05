#!/usr/bin/env bash
# Tests for feature 0000614-step-temp-variable, REQ-001: the driver sets RAVINTIO_STEP_TMP to the
# step's .t folder, next to TMPDIR and GIT_CEILING_DIRECTORIES (0000608, ADR-0352 revision).
#
# Claude Code's Bash tool replaces TMPDIR in every command, so the session needs a second name that
# the tool keeps. The stub claude records its environment (see helpers/scheduler-fixture.sh).

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

DRIVER="$SCRIPT_DIR/../scripts/initiative-run.mjs"
WORK="$(mktemp -d -t ravintio_0000614_req001_XXXXXX)"
trap 'chmod -R u+w "$WORK" 2>/dev/null; rm -rf "$WORK"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT HUP
source "$SCRIPT_DIR/helpers/scheduler-fixture.sh"

echo ""
echo "=== REQ-001 AC-1, AC-2: the session sees RAVINTIO_STEP_TMP and keeps the other variables ==="
R="$(make_repo steptmp 1 '1||' '2||1')"
run_sched "$R"
norm() { printf '%s' "${1#/private}"; }
CWD_SEEN="$(stub_env "$R" 2 cwd)"
assert_equals "0" "$CODE" "REQ-001: driver exits 0"
assert_equals "$(norm "$CWD_SEEN")/.t" "$(norm "$(stub_env "$R" 2 STEPTMP)")" "REQ-001 AC-1: RAVINTIO_STEP_TMP is {worktree}/.t"
assert_equals "$(norm "$CWD_SEEN")/.t" "$(norm "$(stub_env "$R" 2 TMPDIR)")" "REQ-001 AC-2: TMPDIR is still {worktree}/.t"
assert_equals "$(norm "$CWD_SEEN")/.t" "$(norm "$(stub_env "$R" 2 CEILING)")" "REQ-001 AC-2: GIT_CEILING_DIRECTORIES is still {worktree}/.t"

print_summary
