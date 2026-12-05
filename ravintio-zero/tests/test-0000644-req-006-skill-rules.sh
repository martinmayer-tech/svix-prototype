#!/usr/bin/env bash
# 0000644 req-006: the skills and templates carry the living doc rules.
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
PACK="$(cd "$SCRIPT_DIR/.." && pwd)"

echo "=== REQ-006 AC-1: the implement skill reads the manifest ==="
assert_rule docs-impl-manifest "read the doc's manifest" "docs/manifest/" "Refuse an edit outside its" "only what is true now" "Simplified Technical English"

echo "=== REQ-006 AC-2: the ship skill runs the checks ==="
assert_rule docs-ship-check "docs-check.mjs check" "docs-check.mjs ship --base" "Stop on exit 1" "NOT updated"

echo "=== REQ-006: a superseded ADR gains a Revision section ==="
assert_rule shp-plan-adr-superseded "## Revision" "Never edit its original text"

echo "=== REQ-006 AC-3: no living doc asks for a stamp ==="
STAMPED="$(grep -l "Last updated: {feature-id}" "$PACK"/skills/*/SKILL.md "$PACK"/templates/*.template.md 2>/dev/null)"
assert_equals "" "$STAMPED" "no skill or template asks for a Last updated stamp"

print_summary
