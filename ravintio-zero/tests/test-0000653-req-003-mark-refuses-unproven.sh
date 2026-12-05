#!/usr/bin/env bash
# Test: 0000653 req-003
# build-log-mark.mjs Done refuses an inline or docs unit with no RED and GREEN line, and an unknown class.

set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
ZERO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
MARK="$ZERO_DIR/scripts/build-log-mark.mjs"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
run_mark() { OUT=$(node "$MARK" "$@" 2>&1); CODE=$?; }
fresh() { printf '# Log\n\n### P2: Implement\n\n' > "$1"; }

echo "=== AC-1: an inline unit with no RED line is refused ==="
fresh "$TMP/a.md"
cp "$TMP/a.md" "$TMP/a.before"
run_mark Done U1 --class code --tier inline --effort none --log "$TMP/a.md"
assert_equals "2" "$CODE" "AC-1: exits 2"
assert_contains "RED: U1" "$OUT" "AC-1: names the missing RED line"
if cmp -s "$TMP/a.md" "$TMP/a.before"; then _pass_line "AC-1: the log keeps its bytes"; else _fail_line "AC-1: the log keeps its bytes"; FAIL=$((FAIL+1)); fi

echo "=== AC-1b: a RED line with no GREEN line is refused ==="
fresh "$TMP/b.md"
node "$MARK" RED U1 --log "$TMP/b.md" > /dev/null
run_mark Done U1 --class code --tier inline --effort none --log "$TMP/b.md"
assert_equals "2" "$CODE" "AC-1b: exits 2"
assert_contains "GREEN: U1" "$OUT" "AC-1b: names the missing GREEN line"

echo "=== AC-1c: a docs unit with no markers is refused ==="
fresh "$TMP/c.md"
run_mark Done U2 --class docs --tier primary --effort low --log "$TMP/c.md"
assert_equals "2" "$CODE" "AC-1c: exits 2"

echo "=== AC-2: a proven unit is accepted ==="
fresh "$TMP/d.md"
node "$MARK" RED U1 --log "$TMP/d.md" > /dev/null
node "$MARK" GREEN U1 --log "$TMP/d.md" > /dev/null
run_mark Done U1 --class code --tier inline --effort none --log "$TMP/d.md"
assert_equals "0" "$CODE" "AC-2: exits 0"
assert_contains "- Done: U1 (code, inline, none," "$(cat "$TMP/d.md")" "AC-2: appends the line"

echo "=== AC-2b: a unit that is neither inline nor docs needs no markers ==="
fresh "$TMP/e.md"
run_mark Done U3 --class code --tier primary --effort high --log "$TMP/e.md"
assert_equals "0" "$CODE" "AC-2b: exits 0"

echo "=== AC-3: an unknown class is refused ==="
fresh "$TMP/f.md"
cp "$TMP/f.md" "$TMP/f.before"
run_mark Done U1 --class thing --tier primary --effort low --log "$TMP/f.md"
assert_equals "2" "$CODE" "AC-3: exits 2"
assert_contains "class" "$OUT" "AC-3: names the class"
if cmp -s "$TMP/f.md" "$TMP/f.before"; then _pass_line "AC-3: the log keeps its bytes"; else _fail_line "AC-3: the log keeps its bytes"; FAIL=$((FAIL+1)); fi

echo "=== AC-4: inline in the class field is refused ==="
fresh "$TMP/g.md"
run_mark Done U1 --class inline --tier primary --effort none --log "$TMP/g.md"
assert_equals "2" "$CODE" "AC-4: exits 2"

print_summary
