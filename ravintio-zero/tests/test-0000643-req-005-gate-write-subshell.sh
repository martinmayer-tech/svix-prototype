#!/usr/bin/env bash
# 0000643 req-005: gate-write restores the folder when a subshell closes
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
node "$SCRIPT_DIR/test-0000643-req-005-gate-write-subshell.mjs"
exit $?
