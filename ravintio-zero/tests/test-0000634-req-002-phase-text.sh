#!/usr/bin/env bash
# Tests for feature 0000634-fast-baseline-command, req-002:
# P0, P2, and P3 text, the product template, and the testing standard
# use the baseline command script.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
ROOT="$(repo_root "$SCRIPT_DIR")"
PACK="$ROOT/src/ravintio-zero"
[ -d "$PACK" ] || PACK="$ROOT/ravintio-zero"

echo ""
echo "=== REQ-002 AC-1: the phase text names the script ==="
assert_rule p0-start-baseline "baseline-command.mjs" "clean clone"
assert_rule implement-full-suite-once "baseline-command.mjs"
assert_rule piv-p3-test-step "baseline-command.mjs"

echo ""
echo "=== REQ-002 AC-2: the fallback text ==="
assert_rule p0-start-baseline "exits 1" "run-tests.sh" "build log"

echo ""
echo "=== REQ-002 AC-3: the template and the standard ==="
assert_contains "baselineCommand" "$(cat "$PACK/templates/product.template.yml")" "the product template documents the key"
assert_contains "baselineCommand" "$(cat "$PACK/standards/testing-standards.md")" "the testing standard names the key"

print_summary
