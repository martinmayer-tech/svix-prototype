#!/usr/bin/env bash
# Tests for feature 0000642 REQ-004: the standard and the living docs describe the suite.
# AC-1: the standard states the rules. AC-2: the architecture overview names the runner.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

STANDARD="${EVAL_STANDARD:-$SCRIPT_DIR/../standards/skill-evaluation-standards.md}"
ROOT="$(repo_root "$SCRIPT_DIR")"

text="$(cat "$STANDARD" 2>/dev/null || true)"
assert_contains "--yes" "$text" "AC-1: the standard names --yes"
assert_contains "CI" "$text" "AC-1: the standard names CI"
assert_contains "100 minus 20" "$text" "AC-1: the standard states the score formula"
assert_contains "eval-run.mjs" "$text" "AC-1: the standard names the runner"

overview="$(cat "$ROOT/docs/architecture-overview.md" 2>/dev/null || true)"
assert_contains "eval-run.mjs" "$overview" "AC-2: the architecture overview names the runner"

print_summary
