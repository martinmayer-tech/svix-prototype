#!/usr/bin/env bash
# Tests for feature 0000659 REQ-003: the coord-activate-command rule describes the wait for a first check.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="${ZERO_DIR:-$SCRIPT_DIR/..}"

echo "=== REQ-003 AC-1: the rule names the wait, both variables, and the stop ==="
assert_rule coord-activate-command 'first check' 'RAVINTIO_ACTIVATE_CHECK_WAIT' 'RAVINTIO_ACTIVATE_CHECK_POLL' 'I-B Activate: Blocked:'

print_summary
