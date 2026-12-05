#!/usr/bin/env bash
# Tests for feature 0000633-monitor-expiry-rearm, req-001:
# the P0 baseline rule and the validate suite rule name the 10-minute
# Monitor expiry, the re-arm, and the background command wait, and keep
# the base wait text.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== AC-1: the baseline rule names the expiry and the re-arm ==="
assert_rule p0-start-baseline "Monitor" "10 minutes" "re-arm" "background command"

echo ""
echo "=== AC-2: the validate suite rule names the expiry and the re-arm ==="
assert_rule orc-p3-fast-suite-wait "Monitor" "10 minutes" "re-arm" "background command"

echo ""
echo "=== AC-3: both rules keep the base wait text ==="
assert_rule p0-start-baseline "end marker" "process id" "pgrep -f" "7200000"
assert_rule orc-p3-fast-suite-wait "end marker" "process id" "pgrep -f"

print_summary
