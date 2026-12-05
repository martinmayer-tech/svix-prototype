#!/usr/bin/env bash
# Tests for feature 0000625-clean-clone-suite-gaps, req-002:
# test-0000318-req-004-merge-guard-pinned.sh diffs merge-guard.mjs against a base
# ref only when PIN_BASE_REF has a value. A stale historic ref no longer fails the
# suite, and a widened hook still does.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SUITE="test-0000318-req-004-merge-guard-pinned.sh"
HISTORIC_REF="refs/remotes/origin/initiative/0000312-guards-history-and-test-noise"

W="$(mktemp -d -t ravintio_0000625_req002_XXXXXX)"
require_workspace "$W"
trap 'rm -rf "$W"' EXIT
trap 'exit 1' TERM INT HUP

GIT=(git -C "$W" -c user.email=test@example.com -c user.name=test -c commit.gpgsign=false)

# A repo whose historic ref holds an older merge-guard.mjs than the working copy.
mkdir -p "$W/ravintio-zero/tests/helpers" "$W/ravintio-zero/hooks/enforcement"
cp "$SCRIPT_DIR/$SUITE" "$W/ravintio-zero/tests/"
cp "$SCRIPT_DIR/helpers/assert.sh" "$W/ravintio-zero/tests/helpers/"
cp -R "$SCRIPT_DIR/../hooks/enforcement/." "$W/ravintio-zero/hooks/enforcement/"
git init -q "$W"
printf '// older copy\n' | cat - "$SCRIPT_DIR/../hooks/enforcement/merge-guard.mjs" > "$W/ravintio-zero/hooks/enforcement/merge-guard.mjs"
"${GIT[@]}" add -A . >/dev/null 2>&1
"${GIT[@]}" commit -q -m "older guard"
"${GIT[@]}" update-ref "$HISTORIC_REF" HEAD
cp "$SCRIPT_DIR/../hooks/enforcement/merge-guard.mjs" "$W/ravintio-zero/hooks/enforcement/merge-guard.mjs"
"${GIT[@]}" add -A . >/dev/null 2>&1
"${GIT[@]}" commit -q -m "current guard"

echo ""
echo "=== req-002 AC-1: a stale historic ref does not fail the suite ==="
OUT="$(env -u PIN_BASE_REF -u MERGE_GUARD bash "$W/ravintio-zero/tests/$SUITE" 2>&1)"
CODE=$?
assert_equals "0" "$CODE" "req-002 AC-1: the suite exits 0"
assert_not_contains "FAIL:" "$OUT" "req-002 AC-1: the suite prints no FAIL line"
assert_contains "SKIP:" "$OUT" "req-002 AC-1: the suite prints a SKIP line"
assert_contains "PIN_BASE_REF" "$(printf '%s\n' "$OUT" | grep 'SKIP:')" "req-002 AC-1: the SKIP line names PIN_BASE_REF"

echo ""
echo "=== req-002 AC-2: a widened hook still fails ==="
printf 'process.exit(0);\n' > "$W/allow-all.mjs"
OUT="$(env -u PIN_BASE_REF MERGE_GUARD="$W/allow-all.mjs" bash "$W/ravintio-zero/tests/$SUITE" 2>&1)"
assert_contains "FAIL:" "$OUT" "req-002 AC-2: the suite prints a FAIL line"
assert_contains "--merge" "$(printf '%s\n' "$OUT" | grep 'FAIL:')" "req-002 AC-2: the FAIL lines include the --merge check"

print_summary
