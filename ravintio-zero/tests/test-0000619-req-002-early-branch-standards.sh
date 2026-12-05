#!/usr/bin/env bash
# Tests for feature 0000619 REQ-002: the roadmap standards describe the early-branch order.
# AC-1: the chart and activate anchors name the early branch and the draft path.
# AC-2: both pack trees hold the same standards text.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

PACK="$SCRIPT_DIR/.."
REPO="$(repo_root)"

# AC-1
assert_rule rm-early-branch-chart "initiative/{id}-{slug}" "before the chart" "chore/" "draft"
assert_rule rm-early-branch-activate "no draft" "draft path" "initiative-activate.mjs" "one coordinator PR" "charted"

# AC-2: anchors are comments, so drop them before the compare.
rel="standards/roadmap-standards.md"
if cmp -s <(sed -E '/^[[:space:]]*<!-- rule: [a-z0-9-]+ -->[[:space:]]*$/d' "$REPO/src/ravintio-zero/$rel" | strip_rule_anchors) <(sed -E '/^[[:space:]]*<!-- rule: [a-z0-9-]+ -->[[:space:]]*$/d' "$REPO/ravintio-zero/$rel" | strip_rule_anchors); then
  assert_equals "ok" "ok" "REQ-002 AC-2: both trees hold the same $rel"
else
  assert_equals "same" "differs" "REQ-002 AC-2: both trees hold the same $rel"
fi

print_summary
