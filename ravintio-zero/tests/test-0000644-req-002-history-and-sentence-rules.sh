#!/usr/bin/env bash
# 0000644 req-002-history-and-sentence-rules
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
node "$SCRIPT_DIR/test-0000644-req-002-history-and-sentence-rules.mjs"
exit $?
