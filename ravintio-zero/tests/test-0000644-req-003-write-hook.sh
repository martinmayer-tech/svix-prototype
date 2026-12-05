#!/usr/bin/env bash
# 0000644 req-003-write-hook
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
node "$SCRIPT_DIR/test-0000644-req-003-write-hook.mjs"
exit $?
