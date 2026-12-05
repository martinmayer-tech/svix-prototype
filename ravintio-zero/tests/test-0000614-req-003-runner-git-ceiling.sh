#!/usr/bin/env bash
# Tests for feature 0000614-step-temp-variable, REQ-003: run-tests.sh sets GIT_CEILING_DIRECTORIES to
# its run folder, so a suite that expects a folder outside a git repo still sees none, even when the
# run folder sits inside a worktree (0000608, ADR-0352 revision).

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
# The nested runner must print probe lines, so a quiet outer run must not reach it.
unset RAVINTIO_TEST_QUIET
source "$SCRIPT_DIR/helpers/assert.sh"

WORK="$(mktemp -d -t ravintio_0000614_req003_XXXXXX)"
trap 'rm -rf "$WORK"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT HUP

D="$WORK/pack"
mkdir -p "$D/tests/helpers" "$D/tests/regression" "$WORK/repo/.t"
git init -q "$WORK/repo" >/dev/null 2>&1
cp "$SCRIPT_DIR/run-tests.sh" "$SCRIPT_DIR/run-tests.ps1" "$D/tests/"
cp "$SCRIPT_DIR/helpers/assert.sh" "$SCRIPT_DIR/helpers/git-isolation.sh" "$D/tests/helpers/"
printf '{"tests":[]}\n' > "$D/tests/regression/regression-manifest.json"
cat > "$D/tests/test-probe.sh" <<'PROBE'
#!/usr/bin/env bash
echo "PROBE_SAME=$([ "${GIT_CEILING_DIRECTORIES-unset}" = "${TMPDIR-x}" ] && echo yes || echo no)"
ws="$(mktemp -d "$TMPDIR/ws.XXXXXX")"
echo "PROBE_REPO=$(git -C "$ws" rev-parse --is-inside-work-tree 2>/dev/null || echo none)"
exit 0
PROBE

OUT="$(RAVINTIO_STEP_TMP="$WORK/repo/.t" RAVINTIO_PWSH=/nonexistent/pwsh bash "$D/tests/run-tests.sh" 2>&1)"

echo ""
echo "=== REQ-003 AC-1: the ceiling names the run folder ==="
assert_contains "PROBE_SAME=yes" "$OUT" "REQ-003 AC-1: GIT_CEILING_DIRECTORIES equals the suite's TMPDIR"

echo ""
echo "=== REQ-003 AC-2: no repo above the run folder ==="
assert_contains "PROBE_REPO=none" "$OUT" "REQ-003 AC-2: git finds no repository for a folder below a run folder inside a worktree"

print_summary
