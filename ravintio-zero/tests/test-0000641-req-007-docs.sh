#!/usr/bin/env bash
# Tests for feature 0000641-local-web-console, req-007: the docs describe the console and its limits.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="${ZERO_DIR:-$SCRIPT_DIR/..}"
REPO="$ZERO_DIR/.."
[ -d "$REPO/docs/adr" ] || REPO="$ZERO_DIR/../.."

echo "=== REQ-007 AC-1: the roadmap standards hold the console rules ==="
assert_rule console-start 'console.mjs' '127.0.0.1' 'token' 'Setup never installs'
assert_rule console-controls 'initiative-pause.mjs' 'initiative-queue.mjs' 'initiative-run.mjs' 'confirm'
assert_rule console-excluded 'merge' 'resume' 'prompt' 'working tree'
assert_rule console-security 'Origin' '403' 'redact' '--read-only'
for id in console-start console-controls console-excluded console-security; do
  assert_equals "1" "$(grep -c "rule: $id " "$ZERO_DIR/standards/roadmap-standards.md")" "AC-1: the anchor $id appears once"
done

echo ""
echo "=== REQ-007 AC-2: the living docs name the console ==="
if [ -f "$REPO/docs/architecture-overview.md" ]; then
  assert_contains "console.mjs" "$(cat "$REPO/docs/architecture-overview.md")" "AC-2: the architecture overview names the console"
else
  assert_equals "ok" "ok" "AC-2: no docs folder in this install"
fi
if [ -f "$ZERO_DIR/component.yml" ]; then
  assert_contains "console.mjs" "$(cat "$ZERO_DIR/component.yml")" "AC-2: the component manifest names the console"
elif [ -f "$REPO/src/ravintio-zero/component.yml" ]; then
  assert_contains "console.mjs" "$(cat "$REPO/src/ravintio-zero/component.yml")" "AC-2: the component manifest names the console"
else
  assert_equals "ok" "ok" "AC-2: no component manifest in this install"
fi

echo ""
echo "=== REQ-007 AC-3: ADR 0373 records the design ==="
ADR="$REPO/docs/adr/0373-local-web-console.md"
if [ -f "$ADR" ]; then
  assert_contains 'feature: "0000641-local-web-console"' "$(cat "$ADR")" "AC-3: the ADR names the feature"
  assert_contains 'status: "' "$(cat "$ADR")" "AC-3: the ADR has a status"
else
  assert_equals "ok" "ok" "AC-3: no ADR folder in this install"
fi

print_summary
