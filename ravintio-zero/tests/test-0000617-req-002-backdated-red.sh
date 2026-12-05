#!/usr/bin/env bash
# Test: 0000617 req-002 backdated-red
# build-log-check.mjs fails a RED line whose time is earlier than the In progress
# line of the same unit, and names the unit and the line number.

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
echo "=== req-002 AC-1: a RED before its start fails ==="
cat > "$TMP/early.txt" <<'M'
- In progress: U-1 (2026-10-28T12:25:00Z)
- RED: U-1 (2026-10-28T12:20:00Z)
- GREEN: U-1 (2026-10-28T12:26:00Z)
M
log "$TMP/early.md" "$TMP/early.txt"
run_check "$TMP/early.md"
assert_equals "1" "$CODE" "req-002 AC-1: a RED before its start exits 1"
assert_contains "Backdated RED" "$OUT" "req-002 AC-1: the finding says backdated RED"
assert_contains "U-1 (line 37)" "$OUT" "req-002 AC-1: the finding names the unit and the line"

echo ""
echo "=== req-002 AC-2: a RED after its start passes ==="
cat > "$TMP/late.txt" <<'M'
- In progress: U-1 (2026-10-28T12:25:00Z)
- RED: U-1 (2026-10-28T12:25:00Z)
- GREEN: U-1 (2026-10-28T12:26:00Z)
M
log "$TMP/late.md" "$TMP/late.txt"
run_check "$TMP/late.md"
assert_not_contains "Backdated RED" "$OUT" "req-002 AC-2: a RED at or after its start has no finding"

echo ""
echo "=== req-002 AC-3: a unit with no start line passes ==="
cat > "$TMP/nostart.txt" <<'M'
- RED: U-1 (2026-10-28T12:20:00Z)
- GREEN: U-1 (2026-10-28T12:26:00Z)
M
log "$TMP/nostart.md" "$TMP/nostart.txt"
run_check "$TMP/nostart.md"
assert_not_contains "Backdated RED" "$OUT" "req-002 AC-3: a unit with no In progress line has no finding"

print_summary
