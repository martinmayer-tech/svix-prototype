#!/usr/bin/env bash
# 0000644 req-008: a step takes the latest stable release of each dependency.
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo "=== REQ-008 AC-1: rule 1 covers every dependency ==="
assert_rule lib-latest-stable "adds or chooses" "any phase" "libraries" "services" "Docker images" "external tools" "runbook"

echo "=== REQ-008 AC-2: an older major moves to the latest ==="
assert_rule lib-no-old-major "older major" "move it to the latest" "Never pin" "migration bridge" "quirks.md"

echo "=== REQ-008 AC-3: the plan skill checks the registry ==="
assert_rule plan-latest-version "new or changed dependency" "latest stable release" "registry" "build log"

print_summary
