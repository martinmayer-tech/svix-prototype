#!/usr/bin/env bash
# Tests for feature 0000657-retrospective-in-every-step, req-002: initiative-retro-check.mjs
# lists each initiative step with no retrospective record.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

CHECK="$SCRIPT_DIR/../scripts/initiative-retro-check.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cat > "$WORK/initiative.md" <<'INI'
# Initiative: 0000001 - fixture

## Steps

| Step | Feature id | Title | Backlog entries | Bump | Version | Status | Lane | After |
|------|------------|-------|-----------------|------|---------|--------|------|-------|
| 1 | 0000010-first-step | First | 0000002 | minor | 0.1.0 | merged | ship | |
| 2 | 0000011-second-step | Second | 0000003 | minor | | pending | ship | 1 |

## Merges
INI

mkdir -p "$WORK/r1" "$WORK/r2"
printf 'x\n' > "$WORK/r1/0000010-first-step-2026-11-30.md"
cp "$WORK/r1/0000010-first-step-2026-11-30.md" "$WORK/r2/"
printf 'x\n' > "$WORK/r2/0000011-second-step-2026-11-30.md"

echo ""
echo "=== req-002 AC-1: a step with no record is listed ==="
OUT="$(node "$CHECK" --initiative "$WORK/initiative.md" --retros "$WORK/r1" 2>&1)"
CODE=$?
assert_equals "1" "$CODE" "AC-1: exits 1"
assert_contains "0000011-second-step" "$OUT" "AC-1: names the second step"
assert_not_contains "0000010-first-step" "$OUT" "AC-1: leaves the first step out"

echo ""
echo "=== req-002 AC-2: every step has a record ==="
OUT="$(node "$CHECK" --initiative "$WORK/initiative.md" --retros "$WORK/r2" 2>&1)"
CODE=$?
assert_equals "0" "$CODE" "AC-2: exits 0"
assert_not_contains "0000011" "$OUT" "AC-2: lists no step"

echo ""
echo "=== req-002 AC-3: delivery runs the script and never blocks on a gap ==="
assert_rule rm-delivery-steps "initiative-retro-check.mjs" "never block"

print_summary
