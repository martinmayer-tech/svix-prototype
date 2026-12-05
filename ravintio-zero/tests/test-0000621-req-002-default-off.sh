#!/usr/bin/env bash
# Tests for feature 0000621-working-step-sandbox, REQ-002: the sandbox is off unless
# RAVINTIO_STEP_SANDBOX is exactly 1. The driver then passes no --settings.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
unset RAVINTIO_INITIATIVE_ROOT RAVINTIO_INITIATIVE_CONTROL RAVINTIO_INITIATIVE_QUEUE

DRIVER="$SCRIPT_DIR/../scripts/initiative-run.mjs"
WORK="$(mktemp -d -t ravintio_0000621_req002_XXXXXX)"
trap 'chmod -R u+w "$WORK" 2>/dev/null; rm -rf "$WORK"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT HUP
source "$SCRIPT_DIR/helpers/scheduler-fixture.sh"
source "$SCRIPT_DIR/helpers/sandbox-serial.sh"

echo ""
echo "=== REQ-002 AC-1: an unset variable passes no --settings ==="
R="$(make_repo unset 1 '1||' '2||1')"
unset RAVINTIO_STEP_SANDBOX; run_sched "$R"
assert_equals "0" "$CODE" "REQ-002 AC-1: driver exits 0"
assert_equals "" "$(stub_env "$R" 2 SETTINGS)" "REQ-002 AC-1: no --settings argument"

echo ""
echo "=== REQ-002 AC-2: other values pass no --settings ==="
for v in 0 true ""; do
  R="$(make_repo "val-${v:-empty}" 1 '1||' '2||1')"
  export RAVINTIO_STEP_SANDBOX="$v"; run_sched "$R"; unset RAVINTIO_STEP_SANDBOX
  assert_equals "" "$(stub_env "$R" 2 SETTINGS)" "REQ-002 AC-2: value '${v}' passes no --settings"
done

echo ""
echo "=== REQ-002 AC-2: the serial driver passes the same argument list as before ==="
R="$(sandbox_fixture serial)"
sandbox_run "$R" RAVINTIO_STEP_SANDBOX=0
assert_equals "0" "$CODE" "REQ-002 AC-2: serial driver exits 0"
assert_equals "" "$(call_arg_after "$R" 1 --settings)" "REQ-002 AC-2: the serial call has no --settings"
assert_equals "" "$(call_arg_after "$R" 2 --settings)" "REQ-002 AC-2: the resume call has no --settings"

print_summary
