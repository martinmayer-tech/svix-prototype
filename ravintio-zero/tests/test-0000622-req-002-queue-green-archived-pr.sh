#!/usr/bin/env bash
# Tests for feature 0000674 under 0000622, REQ-002: the driver queues an open, green, archived
# step PR when the step session ended without a ready file.
#
# A stub claude exits 0 with no ready file and no session id, so a step that the driver does not
# queue stops with "exited without reaching ready". A stub gh stands in for GitHub through
# RAVINTIO_GH_BIN. GH_MODE picks the PR that gh lists.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

DRIVER="$SCRIPT_DIR/../scripts/initiative-run.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
source "$SCRIPT_DIR/helpers/scheduler-fixture.sh"

mkdir -p "$WORK/bin"
cat > "$WORK/bin/gh-stub" <<'STUB'
#!/usr/bin/env bash
printf '%s\n' "$*" >> "$STUB_DIR/gh.log"
base="initiative/0000050-demo"
ok='{"status":"COMPLETED","conclusion":"SUCCESS"}'
archived='{"path":"plan/_archive/0000051-s1-2026-11-29/build-report.md"}'
case "${GH_MODE:-green}" in
  green) echo "[{\"number\":77,\"baseRefName\":\"$base\",\"statusCheckRollup\":[$ok,{\"state\":\"SUCCESS\"}],\"files\":[$archived]}]" ;;
  failing) echo "[{\"number\":77,\"baseRefName\":\"$base\",\"statusCheckRollup\":[$ok,{\"status\":\"COMPLETED\",\"conclusion\":\"FAILURE\"}],\"files\":[$archived]}]" ;;
  pending) echo "[{\"number\":77,\"baseRefName\":\"$base\",\"statusCheckRollup\":[$ok,{\"status\":\"IN_PROGRESS\",\"conclusion\":\"\"}],\"files\":[$archived]}]" ;;
  nochecks) echo "[{\"number\":77,\"baseRefName\":\"$base\",\"statusCheckRollup\":[],\"files\":[$archived]}]" ;;
  otherbase) echo "[{\"number\":77,\"baseRefName\":\"main\",\"statusCheckRollup\":[$ok],\"files\":[$archived]}]" ;;
  current) echo "[{\"number\":77,\"baseRefName\":\"$base\",\"statusCheckRollup\":[$ok],\"files\":[$archived,{\"path\":\"plan/current/build-log.md\"}]}]" ;;
  two) echo "[{\"number\":77,\"baseRefName\":\"$base\",\"statusCheckRollup\":[$ok],\"files\":[$archived]},{\"number\":78,\"baseRefName\":\"$base\",\"statusCheckRollup\":[$ok],\"files\":[$archived]}]" ;;
  none) echo '[]' ;;
  fail) exit 1 ;;
esac
STUB
chmod +x "$WORK/bin/gh-stub"

yes_no() { [ -e "$1" ] && echo yes || echo no; }

# finish <name> <mode>: runs a step that ends with no ready file. Sets R, S, OUT, and CODE.
finish() {
  R="$(make_repo "$1" 1 '1||')"
  S="$(dirname "$R")/stub"
  GH_MODE="$2" RAVINTIO_GH_BIN="$WORK/bin/gh-stub" STUB_MODE_1=none STUB_DIR="$S" run_sched "$R"
}

echo ""
echo "=== REQ-002 AC-1: a green archived PR reaches the queue ==="
finish green green
assert_equals "0" "$CODE" "AC-1: driver exits 0"
assert_equals "1 77," "$(tr '\n' ',' < "$S/queue.log")" "AC-1: the queue ran for the PR"
assert_contains "I-C Run: Queued: step 1 PR #77" "$OUT" "AC-1: prints a line with the step and the PR"
assert_contains "so the driver wrote ready" "$OUT" "AC-1: the line gives the reason"
assert_not_contains "Resuming:" "$OUT" "AC-1: the step gets no resume"
assert_contains "--head feat/0000051-s1" "$(cat "$S/gh.log")" "AC-1: looks up the step branch"
assert_contains "--state open" "$(cat "$S/gh.log")" "AC-1: looks up open PRs only"
assert_equals "1" "$(wc -l < "$S/gh.log" | tr -d ' ')" "AC-1: one gh call"

echo ""
echo "=== REQ-002 AC-2: a PR that is not green still takes the resume path ==="
for mode in failing pending nochecks otherbase two none fail; do
  finish "stop-$mode" "$mode"
  assert_equals "1" "$CODE" "AC-2 ($mode): driver exits 1"
  assert_contains "exited without reaching ready" "$OUT" "AC-2 ($mode): the step stops as before"
  assert_equals "no" "$(yes_no "$S/queue.log")" "AC-2 ($mode): the queue never ran"
  assert_not_contains "Queued:" "$OUT" "AC-2 ($mode): prints no Queued line"
done

echo ""
echo "=== REQ-002 AC-3: an unarchived PR still takes the resume path ==="
finish current current
assert_equals "1" "$CODE" "AC-3: driver exits 1"
assert_contains "exited without reaching ready" "$OUT" "AC-3: the step stops as before"
assert_equals "no" "$(yes_no "$S/queue.log")" "AC-3: the queue never ran"

print_summary
