#!/usr/bin/env bash
# 0000644 req-001-manifests-and-structure
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
node "$SCRIPT_DIR/test-0000644-req-001-manifests-and-structure.mjs"
exit $?
