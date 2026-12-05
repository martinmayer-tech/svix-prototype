#!/usr/bin/env bash
# Tests for feature 0000635-commit-p3-reports, req-001:
# resume detection reports an untracked P3 report when the build log has no P3 block.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

ZERO_DIR="$SCRIPT_DIR/.."
SCRIPT="$ZERO_DIR/scripts/resume-detect.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

FINDING="untracked P3 report: no P3 block"

# make_ws <name> <log heading>: a repo with a build log and one untracked report
make_ws() {
  local ws="$WORK/$1"
  mkdir -p "$ws/plan/current"
  printf '# Log\n\n### P2: Implement\n%s\n' "${2:-}" > "$ws/plan/current/build-log.md"
  (
    cd "$ws" || exit 1
    git init -q -b main .
    git config user.email t@example.com
    git config user.name t
    git add -A && git commit -qm base
  )
  echo "$ws"
}

detect() { env -u RAVINTIO_INITIATIVE_STEP node "$SCRIPT" "$1" 2>/dev/null; }

echo ""
echo "=== req-001 AC-1: the finding prints ==="
for report in verification-report.md security-report.md acceptance-evidence.md; do
  ws="$(make_ws "one-$report")"
  echo "x" > "$ws/plan/current/$report"
  OUT="$(detect "$ws")"
  assert_contains "$FINDING" "$OUT" "AC-1: an untracked $report prints the finding"
done
ws="$(make_ws two)"
echo x > "$ws/plan/current/security-report.md"
echo x > "$ws/plan/current/verification-report.md"
assert_equals "1" "$(detect "$ws" | grep -cxF "$FINDING")" "AC-1: two reports print one line"
OUT="$(detect "$ws")"
assert_equals "$FINDING" "$(printf '%s\n' "$OUT" | grep -A1 '^last phase: P2$' | tail -1)" "AC-1: the line follows last phase"

echo ""
echo "=== req-001 AC-2: the finding stays silent ==="
ws="$(make_ws three)"
printf '\n### P3: Validate and Accept\n' >> "$ws/plan/current/build-log.md"
echo x > "$ws/plan/current/security-report.md"
assert_not_contains "untracked P3 report" "$(detect "$ws")" "AC-2: a P3 block silences it"
ws="$(make_ws four)"
echo x > "$ws/plan/current/security-report.md"
(cd "$ws" && git add plan/current/security-report.md && git commit -qm report)
assert_not_contains "untracked P3 report" "$(detect "$ws")" "AC-2: a tracked report is silent"

echo ""
echo "=== req-001 AC-3: empty input ==="
ws="$(make_ws five)"
assert_not_contains "untracked P3 report" "$(detect "$ws")" "AC-3: no report prints nothing"
mkdir -p "$WORK/plain/plan/current"
echo x > "$WORK/plain/plan/current/security-report.md"
OUT="$(detect "$WORK/plain")"
assert_not_contains "untracked P3 report" "$OUT" "AC-3: a folder with no repo prints nothing"
env -u RAVINTIO_INITIATIVE_STEP node "$SCRIPT" "$WORK/plain" >/dev/null 2>&1
assert_equals "0" "$?" "AC-3: the script exits 0"

print_summary
