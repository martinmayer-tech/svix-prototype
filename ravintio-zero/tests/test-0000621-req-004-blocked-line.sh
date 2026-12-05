#!/usr/bin/env bash
# Tests for feature 0000621-working-step-sandbox, REQ-004: a sandboxed step prompt tells the
# session to stop with a Blocked: line that names the path when a write fails.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
unset RAVINTIO_INITIATIVE_ROOT RAVINTIO_INITIATIVE_CONTROL RAVINTIO_INITIATIVE_QUEUE

DRIVER="$SCRIPT_DIR/../scripts/initiative-run.mjs"
WORK="$(mktemp -d -t ravintio_0000621_req004_XXXXXX)"
trap 'chmod -R u+w "$WORK" 2>/dev/null; rm -rf "$WORK"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT HUP
source "$SCRIPT_DIR/helpers/scheduler-fixture.sh"
source "$SCRIPT_DIR/helpers/sandbox-serial.sh"

SENTENCE="If a write outside the allowed paths fails, stop with a Blocked: line that names the path."

echo ""
echo "=== REQ-004 AC-1: the start prompt holds the sentence ==="
R="$(sandbox_fixture start)"
sandbox_run "$R" RAVINTIO_STEP_SANDBOX=1
assert_equals "0" "$CODE" "REQ-004 AC-1: driver exits 0"
assert_contains "Run initiative step 1" "$(call_last_arg "$R" 1)" "REQ-004 AC-1: the prompt keeps the step words"
assert_contains "$SENTENCE" "$(call_last_arg "$R" 1)" "REQ-004 AC-1: the start prompt holds the sentence"
assert_contains "Never carry on with an empty path." "$(call_last_arg "$R" 1)" "REQ-004 AC-1: the sentence bans an empty path"

echo ""
echo "=== REQ-004 AC-2: the continue prompt holds the sentence ==="
assert_contains "Continue initiative step 1." "$(call_last_arg "$R" 2)" "REQ-004 AC-2: the second call is the continue prompt"
assert_contains "$SENTENCE" "$(call_last_arg "$R" 2)" "REQ-004 AC-2: the continue prompt holds the sentence"

echo ""
echo "=== REQ-004 AC-3: with the sandbox off the prompt is unchanged ==="
R="$(sandbox_fixture off)"
sandbox_run "$R"
assert_equals "Run initiative step 1" "$(call_last_arg "$R" 1)" "REQ-004 AC-3: the start prompt is unchanged"
assert_not_contains "Never carry on" "$(call_last_arg "$R" 2)" "REQ-004 AC-3: the continue prompt adds no sandbox sentence"

print_summary
