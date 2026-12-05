#!/usr/bin/env bash
# 0000661 req-002: gate-write resolves a target after cd
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
node "$SCRIPT_DIR/test-0000661-req-002-gate-write-path-after-cd.mjs"
exit $?
