#!/usr/bin/env bash
# 0000661 req-001: gate-write accepts a bare root filename
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
node "$SCRIPT_DIR/test-0000661-req-001-gate-write-bare-root-file.mjs"
exit $?
