#!/usr/bin/env bash
# Tests for feature 0000625-clean-clone-suite-gaps, req-001:
# test-0000037-req-004-remove-old-folder.sh skips its core.hooksPath check with a
# named reason in a repo that sets none. It still fails on a wrong value.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SUITE="test-0000037-req-004-remove-old-folder.sh"

W="$(mktemp -d -t ravintio_0000625_req001_XXXXXX)"
require_workspace "$W"
trap 'rm -rf "$W"' EXIT
trap 'exit 1' TERM INT HUP

# build_repo <dir>: a git repo that holds the suite and what it reads, with no hooks path.
build_repo() {
  local dir="$1"
  mkdir -p "$dir/ravintio-zero/tests/helpers" "$dir/ravintio-zero/hooks"
  cp "$SCRIPT_DIR/$SUITE" "$dir/ravintio-zero/tests/"
  cp "$SCRIPT_DIR/helpers/assert.sh" "$dir/ravintio-zero/tests/helpers/"
  cp "$SCRIPT_DIR/README.md" "$dir/ravintio-zero/tests/"
  printf '#!/usr/bin/env bash\n' > "$dir/ravintio-zero/hooks/commit-msg"
  git init -q "$dir"
}

# run_suite <dir>: runs the copied suite with no CI value and no inherited git config.
run_suite() {
  OUT="$(env -u CI GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1 \
    bash "$1/ravintio-zero/tests/$SUITE" 2>&1)"
  CODE=$?
}

echo ""
echo "=== req-001 AC-1: a repo with no hooks path skips the check ==="
build_repo "$W/unset"
run_suite "$W/unset"
assert_equals "0" "$CODE" "req-001 AC-1: the suite exits 0"
assert_not_contains "FAIL:" "$OUT" "req-001 AC-1: the suite prints no FAIL line"
assert_contains "SKIP:" "$OUT" "req-001 AC-1: the suite prints a SKIP line"
assert_contains "core.hooksPath" "$(printf '%s\n' "$OUT" | grep 'SKIP:')" "req-001 AC-1: the SKIP line names core.hooksPath"

echo ""
echo "=== req-001 AC-2: a wrong hooks path still fails ==="
build_repo "$W/wrong"
git -C "$W/wrong" config core.hooksPath other/hooks
run_suite "$W/wrong"
assert_contains "FAIL:" "$OUT" "req-001 AC-2: the suite prints a FAIL line"

print_summary
