#!/usr/bin/env bash
# Test: 0000653 req-001 and req-002
# build-log-check.mjs check 7 reads inline and docs in any Done field, and flags a wrong field.

set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
ZERO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
CHECK="$ZERO_DIR/scripts/build-log-check.mjs"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
run_check() { OUT=$(node "$CHECK" "$1" 2>&1); CODE=$?; }

echo "=== REQ-001 AC-1: swapped fields need RED and GREEN lines ==="
cat > "$TMP/swap.md" <<'LOG'
# Log

### P2: Implement

- Done: U1 (inline, primary, none, 2026-11-29T10:02:00Z)
LOG
run_check "$TMP/swap.md"
assert_equals "1" "$CODE" "REQ-001 AC-1: the check exits 1"
assert_contains 'Unit U1: inline "Done:" line has no "RED: U1" line' "$OUT" "REQ-001 AC-1: names the missing RED line"
assert_contains 'Unit U1: inline "Done:" line has no "GREEN: U1" line' "$OUT" "REQ-001 AC-1: names the missing GREEN line"

echo "=== REQ-001 AC-2: the standard form with markers has no finding ==="
cat > "$TMP/ok.md" <<'LOG'
# Log

### P2: Implement

- RED: U2 (2026-11-29T10:00:00Z)
- GREEN: U2 (2026-11-29T10:01:00Z)
- Done: U2 (code, inline, none, 2026-11-29T10:02:00Z)
LOG
run_check "$TMP/ok.md"
assert_not_contains "Unit U2" "$OUT" "REQ-001 AC-2: no finding names U2"

echo "=== REQ-001 AC-3: an older Done line has no finding ==="
cat > "$TMP/old.md" <<'LOG'
# Log

### P2: Implement

- Done: U3 (2026-11-29T10:02:00Z)
LOG
run_check "$TMP/old.md"
assert_not_contains "Unit U3" "$OUT" "REQ-001 AC-3: no finding names U3"

echo "=== REQ-002 AC-1: inline in the class field ==="
cat > "$TMP/cls.md" <<'LOG'
# Log

### P2: Implement

- RED: U4 (2026-11-29T10:00:00Z)
- GREEN: U4 (2026-11-29T10:01:00Z)
- Done: U4 (inline, primary, none, 2026-11-29T10:02:00Z)
LOG
run_check "$TMP/cls.md"
assert_equals "1" "$CODE" "REQ-002 AC-1: the check exits 1"
assert_contains 'Unit U4: "Done:" line has inline in field 1' "$OUT" "REQ-002 AC-1: names the unit and the field"
assert_contains "tier field" "$OUT" "REQ-002 AC-1: names the tier field"

echo "=== REQ-002 AC-2: docs in the tier field ==="
cat > "$TMP/docs.md" <<'LOG'
# Log

### P2: Implement

- RED: U5 (docs, 2026-11-29T10:00:00Z)
- GREEN: U5 (docs, 2026-11-29T10:01:00Z)
- Done: U5 (content, docs, low, 2026-11-29T10:02:00Z)
LOG
run_check "$TMP/docs.md"
assert_equals "1" "$CODE" "REQ-002 AC-2: the check exits 1"
assert_contains 'Unit U5: "Done:" line has docs in field 2' "$OUT" "REQ-002 AC-2: names the unit and the field"
assert_contains "class field" "$OUT" "REQ-002 AC-2: names the class field"

echo "=== REQ-002 AC-3: a fenced example has no finding ==="
cat > "$TMP/fence.md" <<'LOG'
# Log

### P2: Implement

```
- Done: U6 (inline, primary, none, 2026-11-29T10:02:00Z)
```
LOG
run_check "$TMP/fence.md"
assert_not_contains "Unit U6" "$OUT" "REQ-002 AC-3: no finding names U6"

print_summary
