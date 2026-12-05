#!/usr/bin/env bash
# Tests for feature 0000624-setup-ignores-initiative-ack, req-001:
# setup git-ignores plan/.initiative-ack in a consumer, with or without its own .gitignore.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
ZERO_DIR="$SCRIPT_DIR/.."
ACK="plan/.initiative-ack"
LOG="plan/.prefix-misses.log"

echo ""
echo "=== REQ-001 AC-1: the pack .gitignore holds the ack line ==="
assert_equals "1" "$(grep -cxF "$ACK" "$ZERO_DIR/.gitignore")" "AC-1: pack .gitignore holds $ACK once"

echo ""
echo "=== REQ-001 AC-2: setup appends the lines to a consumer .gitignore ==="
WS=$(mktemp -d -t ravintio_0000624_req001_XXXXXX)
require_workspace "$WS"
trap 'rm -rf "$WS"' EXIT
cp -r "$ZERO_DIR" "$WS/ravintio-zero"
git init -q "$WS" >/dev/null 2>&1
printf 'node_modules/' > "$WS/.gitignore"
commit_workspace_pack "$WS"
(cd "$WS" && bash ravintio-zero/setup.sh claude-code >/dev/null 2>&1)
assert_exit_zero $? "AC-2: setup exits 0"
assert_equals "$ACK" "$(git -C "$WS" check-ignore "$ACK")" "AC-2: the consumer repo ignores $ACK"
assert_equals "$LOG" "$(git -C "$WS" check-ignore "$LOG")" "AC-2: the consumer repo ignores $LOG"
assert_equals "1" "$(grep -cxF 'node_modules/' "$WS/.gitignore")" "AC-2: the existing rule stays a whole line"

echo ""
echo "=== REQ-001 AC-3: a second run adds nothing ==="
BEFORE=$(cat "$WS/.gitignore")
(cd "$WS" && bash ravintio-zero/setup.sh claude-code >/dev/null 2>&1)
assert_equals "1" "$(grep -cxF "$ACK" "$WS/.gitignore")" "AC-3: $ACK appears once after two runs"
assert_equals "$BEFORE" "$(cat "$WS/.gitignore")" "AC-3: the file does not change on a second run"

echo ""
echo "=== REQ-001: setup.ps1 holds the same required lines ==="
assert_equals "1" "$(grep -cF "$ACK" "$ZERO_DIR/setup.ps1")" "setup.ps1 names $ACK"
assert_equals "1" "$(grep -cF "$LOG" "$ZERO_DIR/setup.ps1")" "setup.ps1 names $LOG"
assert_equals "1" "$(grep -cF "$ACK" "$ZERO_DIR/setup.sh")" "setup.sh names $ACK"
assert_equals "1" "$(grep -cF "$LOG" "$ZERO_DIR/setup.sh")" "setup.sh names $LOG"

print_summary
