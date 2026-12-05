#!/usr/bin/env bash
# Test: 0000630 req-001 marker-inside-block
# build-log-mark.mjs inserts a marker above the divider that precedes the Summary heading.

set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
ZERO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
MARK="$ZERO_DIR/scripts/build-log-mark.mjs"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

line_of() { grep -n -m1 -- "$1" "$2" | cut -d: -f1; }

echo "=== AC-1: the line lands above the divider ==="
printf '# Log\n\n### P2: Implement\n\n| a | b |\n\n---\n\n## Summary\n\n| m | v |\n' > "$TMP/div.md"
node "$MARK" RED U1 --log "$TMP/div.md" > /dev/null
node "$MARK" GREEN U1 --log "$TMP/div.md" > /dev/null
RED=$(line_of '^- RED: U1' "$TMP/div.md")
GREEN=$(line_of '^- GREEN: U1' "$TMP/div.md")
DIV=$(line_of '^---$' "$TMP/div.md")
SUM=$(line_of '^## Summary' "$TMP/div.md")
if [ -n "$RED" ] && [ "$RED" -lt "$DIV" ] && [ "$GREEN" -lt "$DIV" ] && [ "$DIV" -lt "$SUM" ]; then
  _pass_line "AC-1: RED and GREEN land above the divider"
else
  _fail_line "AC-1: RED and GREEN land above the divider"; FAIL=$((FAIL+1))
fi
if [ "$RED" -lt "$GREEN" ]; then
  _pass_line "AC-1: lines keep their order"
else
  _fail_line "AC-1: lines keep their order"; FAIL=$((FAIL+1))
fi
assert_equals "13" "$(wc -l < "$TMP/div.md" | tr -d " ")" "AC-1: the log gained two lines"

echo "=== AC-1: blank lines between the divider and the heading ==="
printf '# Log\n\n### P2: Implement\n\n---\n\n\n## Summary\n' > "$TMP/gap.md"
node "$MARK" Done U2 --class code --tier primary --effort low --log "$TMP/gap.md" > /dev/null
DONE=$(line_of '^- Done: U2' "$TMP/gap.md")
DIV=$(line_of '^---$' "$TMP/gap.md")
if [ "$DONE" -lt "$DIV" ]; then
  _pass_line "AC-1: a Done line lands above a divider with blank lines after it"
else
  _fail_line "AC-1: a Done line lands above a divider with blank lines after it"; FAIL=$((FAIL+1))
fi

echo "=== AC-2: no divider before the heading ==="
printf '# Log\n\n### P2: Implement\n\n## Summary\n' > "$TMP/nodiv.md"
node "$MARK" RED U3 --log "$TMP/nodiv.md" > /dev/null
RED=$(line_of '^- RED: U3' "$TMP/nodiv.md")
SUM=$(line_of '^## Summary' "$TMP/nodiv.md")
if [ "$RED" -lt "$SUM" ]; then
  _pass_line "AC-2: the line lands before the Summary heading"
else
  _fail_line "AC-2: the line lands before the Summary heading"; FAIL=$((FAIL+1))
fi

echo "=== AC-3: no heading ==="
printf '# Log\n\n### P2: Implement\n\n---\n' > "$TMP/nosum.md"
node "$MARK" RED U4 --log "$TMP/nosum.md" > /dev/null
if tail -1 "$TMP/nosum.md" | grep '^- RED: U4' >/dev/null; then
  _pass_line "AC-3: the line goes at the end"
else
  _fail_line "AC-3: the line goes at the end"; FAIL=$((FAIL+1))
fi

print_summary
