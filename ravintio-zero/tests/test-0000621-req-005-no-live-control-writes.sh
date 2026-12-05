#!/usr/bin/env bash
# Tests for feature 0000621-working-step-sandbox, REQ-005 (queue item step-8-control-leak): the
# step suites never write into the live control folder of the step that runs them.
#
# The fixture stub claude writes its ready file to $RAVINTIO_INITIATIVE_CONTROL. A session that runs
# the suites by hand has that variable set to its own live folder. The suites and the runner must
# clear the three RAVINTIO_INITIATIVE_ variables first.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

WORK="$(mktemp -d -t ravintio_0000621_req005_XXXXXX)"
trap 'chmod -R u+w "$WORK" 2>/dev/null; rm -rf "$WORK"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT HUP

LIVE="$WORK/live/plan/.initiative-control/step-8"
mkdir -p "$LIVE"

echo ""
echo "=== REQ-005 AC-1: the runner clears the three variables before any suite ==="
RUNNER="$SCRIPT_DIR/run-tests.sh"
assert_contains "unset RAVINTIO_INITIATIVE_STEP RAVINTIO_INITIATIVE_ROOT RAVINTIO_INITIATIVE_CONTROL RAVINTIO_INITIATIVE_QUEUE" "$(cat "$RUNNER")" "REQ-005 AC-1: run-tests.sh unsets the variables"
FIRST_UNSET="$(grep -n '^unset RAVINTIO_INITIATIVE_STEP RAVINTIO_INITIATIVE_ROOT' "$RUNNER" | head -1 | cut -d: -f1)"
FIRST_RUN="$(grep -n 'CLEAR_ARGS+=' "$RUNNER" | head -1 | cut -d: -f1)"
if [ -n "$FIRST_UNSET" ] && [ -n "$FIRST_RUN" ] && [ "$FIRST_UNSET" -lt "$FIRST_RUN" ]; then
  assert_equals "ok" "ok" "REQ-005 AC-1: the unset comes before the suite loop"
else
  assert_equals "unset before the loop" "unset at ${FIRST_UNSET:-none}, loop at ${FIRST_RUN:-none}" "REQ-005 AC-1: the unset comes before the suite loop"
fi

echo ""
echo "=== REQ-005 AC-2: fixture driver suites write nothing into a live-looking control folder ==="
for suite in test-0000621-req-002-default-off.sh test-0000621-req-004-blocked-line.sh; do
  OUT="$(RAVINTIO_INITIATIVE_ROOT="$WORK/live" RAVINTIO_INITIATIVE_CONTROL="$LIVE" RAVINTIO_INITIATIVE_QUEUE=1 \
    RAVINTIO_TEST_QUIET=1 bash "$SCRIPT_DIR/$suite" 2>&1)"
  assert_equals "0" "$?" "REQ-005 AC-2: $suite passes with the variables set"
done
assert_equals "0" "$(find "$LIVE" -type f | wc -l | tr -d ' ')" "REQ-005 AC-2: the live control folder holds no file"

print_summary
