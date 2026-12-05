#!/usr/bin/env bash
# Tests for feature 0000657-retrospective-in-every-step, req-003: initiative-ready.mjs --pr
# reads the ready file back and prints the Ready line only if it holds the PR number.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

HELPER="$SCRIPT_DIR/../scripts/initiative-ready.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# A preload that makes every read of a ready file return an empty string.
cat > "$WORK/blank-read.cjs" <<'PRE'
const fs = require('node:fs');
const real = fs.readFileSync;
fs.readFileSync = function (p, ...rest) {
  if (String(p).endsWith('/ready')) return '';
  return real.call(this, p, ...rest);
};
PRE

echo ""
echo "=== req-003 AC-1: a good read-back prints the Ready line ==="
mkdir -p "$WORK/c1"
OUT="$(RAVINTIO_INITIATIVE_CONTROL="$WORK/c1" node "$HELPER" --pr 42 2>&1)"
CODE=$?
assert_equals "0" "$CODE" "AC-1: exits 0"
assert_contains "I-D Advance: Ready: PR #42" "$OUT" "AC-1: prints the ready line"

echo ""
echo "=== req-003 AC-2: a bad read-back exits 1 with no Ready line ==="
mkdir -p "$WORK/c2"
OUT="$(RAVINTIO_INITIATIVE_CONTROL="$WORK/c2" node -r "$WORK/blank-read.cjs" "$HELPER" --pr 42 2>&1)"
CODE=$?
assert_equals "1" "$CODE" "AC-2: exits 1"
assert_not_contains "Ready:" "$OUT" "AC-2: prints no Ready line"

echo ""
echo "=== req-003 AC-3: a symlinked control folder is refused ==="
mkdir -p "$WORK/real"
ln -s "$WORK/real" "$WORK/link"
OUT="$(RAVINTIO_INITIATIVE_CONTROL="$WORK/link" node "$HELPER" --pr 42 2>&1)"
CODE=$?
assert_equals "1" "$CODE" "AC-3: exits 1"
assert_equals "no" "$([ -e "$WORK/real/ready" ] && echo yes || echo no)" "AC-3: writes no file"

print_summary
