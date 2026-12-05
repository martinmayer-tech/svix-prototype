#!/usr/bin/env bash
# Test: 0000617 req-001 batched-markers
# build-log-check.mjs fails a log where three or more units carry RED and GREEN
# lines at one time, and names each unit and its line number.

set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
CHECK="$ZERO_DIR/scripts/build-log-check.mjs"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT
trap 'exit 129' HUP

# log <file> <markers-file>: five filled blocks, with the P2 markers added.
log() {
  local d=2026-10-28
  {
    printf '# Build Log\n\n## Phase Log\n\n'
    local n name s e w
    for n in 0 1 2 3 4; do
      case $n in 0) name=Discovery;; 1) name=Plan;; 2) name=Implement;; 3) name="Validate and Accept";; 4) name=Ship;; esac
      s="${d}T12:$(printf %02d $((n * 10))):00Z"; e="${d}T12:$(printf %02d $((n * 10 + 9))):00Z"
      printf '### P%s: %s\n\n| Field | Value |\n|-------|-------|\n| Start | `%s` |\n| End | `%s` |\n| Wall clock | `9` |\n| Model tier | primary |\n\n' "$n" "$name" "$s" "$e"
      if [ "$n" = 2 ]; then cat "$2"; printf '\n'; fi
      printf 'Complete: P%s (%s)\n\n' "$n" "$e"
    done
    printf '## Summary\n\n| Metric | Value |\n|--------|-------|\n| Total wall clock | `49` |\n'
  } > "$1"
}
run_check() { OUT=$(node "$CHECK" "$1" 2>&1); CODE=$?; }

echo ""
echo "=== req-001 AC-1: three units at one time fail ==="
cat > "$TMP/batch.txt" <<'M'
- RED: U-1 (2026-10-28T12:25:00Z)
- RED: U-2 (2026-10-28T12:25:00Z)
- RED: U-3 (2026-10-28T12:25:00Z)
- GREEN: U-1 (2026-10-28T12:26:00Z)
- GREEN: U-2 (2026-10-28T12:26:00Z)
- GREEN: U-3 (2026-10-28T12:26:00Z)
M
log "$TMP/batch.md" "$TMP/batch.txt"
run_check "$TMP/batch.md"
assert_equals "1" "$CODE" "req-001 AC-1: three units at one time exit 1"
assert_contains "Batched markers" "$OUT" "req-001 AC-1: the finding says batched markers"
assert_contains "U-1" "$OUT" "req-001 AC-1: the finding names U-1"
assert_contains "U-2" "$OUT" "req-001 AC-1: the finding names U-2"
assert_contains "U-3" "$OUT" "req-001 AC-1: the finding names U-3"
assert_contains "U-1 (line 36)" "$OUT" "req-001 AC-1: the finding names the line of U-1"

echo ""
echo "=== req-001 AC-2: two units at one time pass ==="
cat > "$TMP/two.txt" <<'M'
- RED: U-1 (2026-10-28T12:25:00Z)
- RED: U-2 (2026-10-28T12:25:00Z)
- RED: U-3 (2026-10-28T12:27:00Z)
- GREEN: U-1 (2026-10-28T12:26:00Z)
- GREEN: U-2 (2026-10-28T12:26:00Z)
- GREEN: U-3 (2026-10-28T12:28:00Z)
M
log "$TMP/two.md" "$TMP/two.txt"
run_check "$TMP/two.md"
assert_not_contains "Batched markers" "$OUT" "req-001 AC-2: two units at one time have no batch finding"

echo ""
echo "=== req-001 AC-3: a fenced example has no finding ==="
{ printf '%s\n' '```'; cat "$TMP/batch.txt"; printf '%s\n' '```'; } > "$TMP/fence.txt"
log "$TMP/fence.md" "$TMP/fence.txt"
run_check "$TMP/fence.md"
assert_not_contains "Batched markers" "$OUT" "req-001 AC-3: markers in a code fence have no batch finding"

echo ""
echo "=== req-001: one unit with RED and GREEN at one time passes ==="
cat > "$TMP/docs.txt" <<'M'
- RED: U-1 (docs, 2026-10-28T12:25:00Z)
- GREEN: U-1 (docs, 2026-10-28T12:25:00Z)
M
log "$TMP/docs.md" "$TMP/docs.txt"
run_check "$TMP/docs.md"
assert_not_contains "Batched markers" "$OUT" "req-001: a single docs unit has no batch finding"

print_summary
