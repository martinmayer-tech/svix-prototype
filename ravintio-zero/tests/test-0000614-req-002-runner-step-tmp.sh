#!/usr/bin/env bash
# Tests for feature 0000614-step-temp-variable, REQ-002: run-tests.sh makes its run folder under
# RAVINTIO_STEP_TMP when that variable names an existing folder (0000608, ADR-0352 revision).
# Each case runs a copy of the runner over a small tests/ folder that holds one probe suite.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
# The nested runner must print probe lines, so a quiet outer run must not reach it.
unset RAVINTIO_TEST_QUIET
source "$SCRIPT_DIR/helpers/assert.sh"

WORK="$(mktemp -d -t ravintio_0000614_req002_XXXXXX)"
trap 'rm -rf "$WORK"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT HUP

D="$WORK/pack"
mkdir -p "$D/tests/helpers" "$D/tests/regression" "$WORK/step" "$WORK/other"
cp "$SCRIPT_DIR/run-tests.sh" "$SCRIPT_DIR/run-tests.ps1" "$D/tests/"
cp "$SCRIPT_DIR/helpers/assert.sh" "$SCRIPT_DIR/helpers/git-isolation.sh" "$D/tests/helpers/"
printf '{"tests":[]}\n' > "$D/tests/regression/regression-manifest.json"
cat > "$D/tests/test-probe.sh" <<'PROBE'
#!/usr/bin/env bash
echo "PROBE_TMPDIR=${TMPDIR-unset}"
exit 0
PROBE

# Prints the suite's TMPDIR with any /private prefix removed, so macOS paths compare.
probe_tmpdir() {
  env "$@" RAVINTIO_PWSH=/nonexistent/pwsh bash "$D/tests/run-tests.sh" 2>&1 | sed -n 's/^PROBE_TMPDIR=//p' | sed 's|^/private||'
}
under() { case "$2" in "$1"/*) echo yes ;; *) echo no ;; esac; }

echo ""
echo "=== REQ-002 AC-1: a suite sees a TMPDIR below RAVINTIO_STEP_TMP ==="
SEEN="$(probe_tmpdir RAVINTIO_STEP_TMP="$WORK/step" TMPDIR="$WORK/other")"
assert_equals "yes" "$(under "${WORK#/private}/step" "$SEEN")" "REQ-002 AC-1: TMPDIR sits below RAVINTIO_STEP_TMP, not below the caller's TMPDIR"

echo ""
echo "=== REQ-002 AC-2: with no usable variable the runner keeps its behaviour ==="
# macOS mktemp -t picks its own folder, so the check is that the run folder is a runner folder
# that sits outside RAVINTIO_STEP_TMP and that no folder appears at the missing path.
SEEN="$(probe_tmpdir TMPDIR="$WORK/other")"
assert_contains "ravintio_run_" "$SEEN" "REQ-002 AC-2: an unset variable still gives the suite a ravintio_run folder"
SEEN="$(probe_tmpdir RAVINTIO_STEP_TMP="$WORK/missing" TMPDIR="$WORK/other")"
assert_contains "ravintio_run_" "$SEEN" "REQ-002 AC-2: a missing folder still gives the suite a ravintio_run folder"
assert_equals "no" "$(under "${WORK#/private}/missing" "$SEEN")" "REQ-002 AC-2: the runner does not make the missing folder"
assert_equals "no" "$([ -e "$WORK/missing" ] && echo yes || echo no)" "REQ-002 AC-2: the missing folder stays missing"

echo ""
echo "=== REQ-002: the run folder is gone after the run ==="
assert_equals "0" "$(find "$WORK/step" -mindepth 1 | wc -l | tr -d ' ')" "REQ-002: the runner removes the run folder it made under RAVINTIO_STEP_TMP"

print_summary
