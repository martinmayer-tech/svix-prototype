#!/usr/bin/env bash
# Tests for feature 0000625-clean-clone-suite-gaps, req-003:
# test-0000450-req-004-report-format.sh finds the repo root from its own path, so it
# reads docs/ in a copied tree. It still fails when a doc is missing.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SUITE="test-0000450-req-004-report-format.sh"
ROOT="$SCRIPT_DIR"
while [ ! -f "$ROOT/docs/decisions-index.md" ] && [ "$ROOT" != "/" ]; do
  ROOT="$(dirname "$ROOT")"
done

W="$(mktemp -d -t ravintio_0000625_req003_XXXXXX)"
require_workspace "$W"
trap 'rm -rf "$W"' EXIT
trap 'exit 1' TERM INT HUP

# The copy holds only what the suite reads: the pack folder and docs/.
mkdir -p "$W/tree"
cp -R "$ROOT/ravintio-zero" "$W/tree/ravintio-zero"
cp -R "$ROOT/docs" "$W/tree/docs"
rm -rf "$W/tree/ravintio-zero/.t" "$W/tree/docs/.t"

run_suite() {
  OUT="$(bash "$W/tree/ravintio-zero/tests/$SUITE" 2>&1)"
  CODE=$?
}

echo ""
echo "=== req-003 AC-1: the suite reads docs in a copied tree ==="
run_suite
assert_equals "0" "$CODE" "req-003 AC-1: the suite exits 0"
assert_not_contains "FAIL:" "$OUT" "req-003 AC-1: the suite prints no FAIL line"

echo ""
echo "=== req-003 AC-2: a missing doc still fails ==="
rm "$W/tree/docs/architecture-overview.md"
run_suite
assert_contains "FAIL:" "$OUT" "req-003 AC-2: the suite prints a FAIL line"
assert_contains "initiative-status.mjs" "$OUT" "req-003 AC-2: the FAIL line names the status script"

print_summary
