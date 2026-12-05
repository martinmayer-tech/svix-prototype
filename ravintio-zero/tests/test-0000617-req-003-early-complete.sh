#!/usr/bin/env bash
# Test: 0000617 req-003 early-complete
# build-log-check.mjs fails a Complete: P{n} line timed before the first commit of
# the phase artefacts, and names the phase and the line number.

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
    local n name s e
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

# commit <dir> <date> <message> <path>: stage one path and commit it at <date>.
commit() {
  git -C "$1" add "$4"
  GIT_COMMITTER_DATE="$2" GIT_AUTHOR_DATE="$2" \
    git -C "$1" -c user.name=t -c user.email=t@example.com commit -qm "$3"
}

# repo <dir> <changelog-date>: a repository that commits the log, then the P4
# artefact (a changelog entry) at <changelog-date>. An empty date adds no entry.
repo() {
  mkdir -p "$1"
  git -C "$1" init -q
  : > "$TMP/none.txt"
  log "$1/build-log.md" "$TMP/none.txt"
  commit "$1" "2026-10-28T12:50:00Z" log build-log.md
  if [ -n "$2" ]; then
    mkdir -p "$1/plan/changelog"
    printf 'entry\n' > "$1/plan/changelog/entry.md"
    commit "$1" "$2" changelog plan/changelog/entry.md
  fi
}

echo ""
echo "=== req-003 AC-1: a Complete before its artefacts fails ==="
repo "$TMP/early" "2026-10-28T13:30:00Z"
run_check "$TMP/early/build-log.md"
assert_equals "1" "$CODE" "req-003 AC-1: Complete: P4 before the changelog commit exits 1"
assert_contains "Early Complete" "$OUT" "req-003 AC-1: the finding says early complete"
assert_contains "P4 (line 59)" "$OUT" "req-003 AC-1: the finding names the phase and the line"

echo ""
echo "=== req-003 AC-2: a Complete after its artefacts passes ==="
repo "$TMP/late" "2026-10-28T12:49:30Z"
run_check "$TMP/late/build-log.md"
assert_not_contains "Early Complete" "$OUT" "req-003 AC-2: Complete: P4 after the changelog commit has no finding"

echo ""
echo "=== req-003 AC-3: a phase with no artefact commit passes ==="
repo "$TMP/none" ""
run_check "$TMP/none/build-log.md"
assert_not_contains "Early Complete" "$OUT" "req-003 AC-3: no artefact commit has no finding"

echo ""
echo "=== req-003: a log outside git skips the check ==="
log "$TMP/outside.md" "$TMP/none.txt"
run_check "$TMP/outside.md"
assert_not_contains "Early Complete" "$OUT" "req-003: a log outside git has no finding"

print_summary
