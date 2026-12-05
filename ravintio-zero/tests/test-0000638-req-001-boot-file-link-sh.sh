#!/usr/bin/env bash
# Tests for feature 0000638-refuse-boot-file-link, req-001:
# setup.sh refuses a link at the boot file path, for the regenerate write
# and the override append.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
CLAUDE_LINE="  ! Refused: CLAUDE.md is a link, boot file not written"
AGENTS_LINE="  ! Refused: AGENTS.md is a link, boot file not written"

make_workspace() {
  local dir
  dir=$(mktemp -d -t ravintio_0000638_setup_test_XXXXXX)
  require_workspace "$dir"
  cp -r "$ZERO_DIR" "$dir/ravintio-zero"
  commit_workspace_pack "$dir"
  echo "$dir"
}

add_override() {
  mkdir -p ravintio-overrides/instructions
  echo "override text for the boot file" > ravintio-overrides/instructions/custom-001-test.md
  commit_workspace_pack "$PWD"
}

echo ""
echo "=== req-001 AC-1: a link at CLAUDE.md ==="
WS=$(make_workspace); cd "$WS"
echo "victim content" > victim.txt
BEFORE="$(cksum < victim.txt)"
ln -s victim.txt CLAUDE.md
OUT="$(bash ravintio-zero/setup.sh claude-code 2>&1)"; EXIT=$?
assert_equals "0" "$EXIT" "req-001 AC-1: setup exits 0"
assert_equals "$BEFORE" "$(cksum < victim.txt)" "req-001 AC-1: the target keeps its bytes"
assert_contains "$CLAUDE_LINE" "$OUT" "req-001 AC-1: the fixed line is printed"
[ -L CLAUDE.md ] && R=link || R=gone
assert_equals "link" "$R" "req-001 AC-1: the link stays"
cd /; rm -rf "$WS"

echo ""
echo "=== req-001 AC-1: a link at AGENTS.md with an override ==="
WS=$(make_workspace); cd "$WS"
add_override
echo "victim content" > victim.txt
BEFORE="$(cksum < victim.txt)"
ln -s victim.txt AGENTS.md
OUT="$(bash ravintio-zero/setup.sh codex 2>&1)"; EXIT=$?
assert_equals "0" "$EXIT" "req-001 AC-1: codex setup exits 0"
assert_equals "$BEFORE" "$(cksum < victim.txt)" "req-001 AC-1: codex target keeps its bytes, no override appended"
assert_contains "$AGENTS_LINE" "$OUT" "req-001 AC-1: the AGENTS.md fixed line is printed"
assert_contains "  ! Refused: AGENTS.md is a link, writing section not installed" "$OUT" "req-001 AC-1: the 0000551 line stays"
cd /; rm -rf "$WS"

echo ""
echo "=== req-001 AC-2: a broken link with an override ==="
WS=$(make_workspace); cd "$WS"
add_override
ln -s missing-target.txt CLAUDE.md
OUT="$(bash ravintio-zero/setup.sh claude-code 2>&1)"; EXIT=$?
assert_equals "0" "$EXIT" "req-001 AC-2: setup exits 0"
[ -e missing-target.txt ] && R=created || R=absent
assert_equals "absent" "$R" "req-001 AC-2: setup creates no link target"
[ -L CLAUDE.md ] && R=link || R=gone
assert_equals "link" "$R" "req-001 AC-2: the link stays"
assert_contains "$CLAUDE_LINE" "$OUT" "req-001 AC-2: the fixed line is printed"
cd /; rm -rf "$WS"

echo ""
echo "=== req-001 AC-3: no link, the install is unchanged ==="
WS=$(make_workspace); cd "$WS"
add_override
OUT="$(bash ravintio-zero/setup.sh claude-code 2>&1)"; EXIT=$?
assert_equals "0" "$EXIT" "req-001 AC-3: setup exits 0"
[ -f CLAUDE.md ] && [ ! -L CLAUDE.md ] && R=file || R=missing
assert_equals "file" "$R" "req-001 AC-3: CLAUDE.md is a plain file"
assert_equals "1" "$(grep -c 'override text for the boot file' CLAUDE.md)" "req-001 AC-3: the override is appended"
assert_not_contains "boot file not written" "$OUT" "req-001 AC-3: no refusal line"
cd /; rm -rf "$WS"

print_summary
