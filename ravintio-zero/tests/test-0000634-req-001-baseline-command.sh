#!/usr/bin/env bash
# Tests for feature 0000634-fast-baseline-command, req-001:
# baseline-command.mjs prints the command that product.yml names.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
ROOT="$(repo_root "$SCRIPT_DIR")"
SCRIPT="$ROOT/src/ravintio-zero/scripts/baseline-command.mjs"
[ -f "$SCRIPT" ] || SCRIPT="$ROOT/ravintio-zero/scripts/baseline-command.mjs"
DEFAULT='RAVINTIO_TEST_QUIET=1 bash ravintio-zero/tests/run-tests.sh'

WORK="$(mktemp -d "${RAVINTIO_STEP_TMP:-${TMPDIR:-/tmp}}/t0000634.XXXXXX")"
require_workspace "$WORK"
trap 'rm -rf "$WORK"' EXIT

run() {
  OUT="$(cd "$WORK" && node "$SCRIPT" "$@" 2>"$WORK/err")"
  RC=$?
  ERR="$(cat "$WORK/err")"
}

echo ""
echo "=== REQ-001 AC-1: a named command ==="
printf 'id: "x"\nbaselineCommand: "go test ./..."\nversion: "1.0.0"\n' > "$WORK/product.yml"
run
assert_equals "go test ./..." "$OUT" "AC-1: the script prints the named command"
assert_equals "0" "$RC" "AC-1: exit 0"

echo ""
echo "=== REQ-001 AC-2: the default command ==="
printf 'id: "x"\n# baselineCommand: "commented"\n' > "$WORK/product.yml"
run
assert_equals "$DEFAULT" "$OUT" "AC-2: a missing key prints the pack suite command"
assert_equals "0" "$RC" "AC-2: exit 0"
rm -f "$WORK/product.yml"
run
assert_equals "$DEFAULT" "$OUT" "AC-2: a missing file prints the pack suite command"

echo ""
echo "=== REQ-001 AC-3: a blank value ==="
printf 'baselineCommand: ""\n' > "$WORK/product.yml"
run
assert_equals "" "$OUT" "AC-3: nothing on stdout"
assert_equals "1" "$RC" "AC-3: exit 1"
assert_contains "baselineCommand" "$ERR" "AC-3: one stderr line names the key"

echo ""
echo "=== REQ-001: the --file flag and the length limit ==="
printf 'baselineCommand: make ci\n' > "$WORK/other.yml"
run --file "$WORK/other.yml"
assert_equals "make ci" "$OUT" "--file reads another file and strips no inner text"
printf 'baselineCommand: "%s"\n' "$(head -c 1001 /dev/zero | tr '\0' a)" > "$WORK/product.yml"
run
assert_equals "1" "$RC" "a value over 1000 characters exits 1"

echo ""
echo "=== NFR-002: the script runs no value ==="
assert_equals "0" "$(grep -c 'child_process' "$SCRIPT")" "the script imports no child_process"

print_summary
