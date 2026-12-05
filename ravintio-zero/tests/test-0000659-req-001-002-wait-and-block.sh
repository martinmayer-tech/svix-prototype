#!/usr/bin/env bash
# Tests for feature 0000659 REQ-001 and REQ-002: initiative-activate.mjs waits for a first check.
# REQ-001: the script polls for a check, then watches. REQ-002: with no check it stops with Blocked.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SCRIPT="${INITIATIVE_ACTIVATE:-$SCRIPT_DIR/../scripts/initiative-activate.mjs}"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.test
export GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.test
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null

ID="0000500-demo"

# Fake gh: the --json poll prints 0 for the first FAKE_GH_EMPTY_POLLS polls, then 1.
# FAKE_GH_NEVER=1 prints 0 on every poll. FAKE_GH_POLL_FAIL=1 makes the poll exit 1.
FAKE_BIN="$TMP_ROOT/bin"
mkdir -p "$FAKE_BIN"
cat > "$FAKE_BIN/gh" <<'GH'
#!/usr/bin/env bash
echo "$*" >> "$GH_LOG"
case "$1 $2" in
  "auth status") exit 0 ;;
  "pr create") touch "$GH_LOG.pr"; echo "https://example.test/o/r/pull/7"; exit 0 ;;
  "pr list") [ -f "$GH_LOG.pr" ] && echo 7; exit 0 ;;
  "pr checks")
    case "$*" in
      *--json*)
        [ -n "${FAKE_GH_POLL_FAIL:-}" ] && exit 1
        n=$(cat "$GH_LOG.polls" 2>/dev/null || echo 0); n=$((n + 1)); echo "$n" > "$GH_LOG.polls"
        if [ -n "${FAKE_GH_NEVER:-}" ] || [ "$n" -le "${FAKE_GH_EMPTY_POLLS:-0}" ]; then echo 0; else echo 1; fi
        exit 0 ;;
    esac
    exit 0 ;;
esac
exit 0
GH
chmod +x "$FAKE_BIN/gh"

new_repo() {
  local d; d="$(mktemp -d "$TMP_ROOT/r.XXXXXX")"
  git init -q --bare -b main "$d/origin.git"
  git init -q -b main "$d/work"
  mkdir -p "$d/work/plan/roadmap/$ID"
  cat > "$d/work/plan/roadmap/$ID/initiative.md" <<'MD'
---
title: "Initiative: 0000500 - demo"
status: "charted"  # proposed | charted | active | delivered | blocked
---
# Initiative: 0000500 - demo

**Branch:** initiative/0000500-demo
**Status:** charted
MD
  (cd "$d/work" && git add -A && git commit -q -m init && git remote add origin "$d/origin.git" && git push -q origin main)
  echo "$d"
}

# activate <dir> [args...] : output in <dir>/out, exit code in <dir>/code. Extra env goes in $ENVX.
activate() {
  local d="$1"; shift
  (cd "$d/work" && env GH_LOG="$d/gh.log" PATH="$FAKE_BIN:$PATH" ${ENVX:-} node "$SCRIPT" "$@" > "$d/out" 2>&1)
  echo $? > "$d/code"
}
code() { cat "$1/code"; }
polls() { grep -c -- 'pr checks .*--json' "$1/gh.log" 2>/dev/null || true; }
log_line() { grep -n -m1 -- "$2" "$1/gh.log" | cut -d: -f1; }

echo ""
echo "=== REQ-001 AC-1: a late check ==="
d="$(new_repo)"
ENVX="FAKE_GH_EMPTY_POLLS=2 RAVINTIO_ACTIVATE_CHECK_POLL=1 RAVINTIO_ACTIVATE_CHECK_WAIT=30" activate "$d" --yes
assert_equals "0" "$(code "$d")" "AC-1: exits 0"
assert_equals "3" "$(polls "$d")" "AC-1: polls three times"
w="$(log_line "$d" "pr checks 7 --watch")"; m="$(log_line "$d" "pr merge 7")"
if [ -n "$w" ] && [ -n "$m" ] && [ "$w" -gt 3 ] && [ "$w" -lt "$m" ]; then
  assert_equals "y" "y" "AC-1: the watch follows the third poll and precedes the merge"
else
  assert_equals "y" "n" "AC-1: the watch follows the third poll and precedes the merge"
fi

echo ""
echo "=== REQ-001 AC-2: a check at once ==="
d="$(new_repo)"
activate "$d" --yes
assert_equals "0" "$(code "$d")" "AC-2: exits 0"
assert_equals "1" "$(polls "$d")" "AC-2: polls once"
assert_contains "pr merge 7 --squash --delete-branch" "$(cat "$d/gh.log")" "AC-2: merges"

echo ""
echo "=== REQ-002 AC-1: no check blocks ==="
d="$(new_repo)"
ENVX="FAKE_GH_NEVER=1 RAVINTIO_ACTIVATE_CHECK_POLL=1 RAVINTIO_ACTIVATE_CHECK_WAIT=2" activate "$d" --yes
assert_equals "1" "$(code "$d")" "AC-1: exits 1"
assert_contains "I-B Activate: Blocked: PR #7 shows no check after 2 seconds" "$(cat "$d/out")" "AC-1: prints Blocked with the PR and limit"
assert_not_contains "pr merge" "$(cat "$d/gh.log")" "AC-1: no merge call"
assert_not_contains "--watch" "$(cat "$d/gh.log")" "AC-1: no watch call"

echo ""
echo "=== REQ-001 AC-3: a rerun resumes and waits again ==="
rm -f "$d/gh.log.polls"; : > "$d/gh.log"
activate "$d" --yes
assert_equals "0" "$(code "$d")" "AC-3: rerun exits 0"
assert_contains "resum" "$(cat "$d/out")" "AC-3: output says it resumes"
assert_equals "1" "$(polls "$d")" "AC-3: the rerun polls for a check"
assert_contains "pr merge 7 --squash --delete-branch" "$(cat "$d/gh.log")" "AC-3: the rerun merges"

echo ""
echo "=== REQ-002 AC-2: a limit of 0 polls once ==="
d="$(new_repo)"
ENVX="FAKE_GH_NEVER=1 RAVINTIO_ACTIVATE_CHECK_WAIT=0" activate "$d" --yes
assert_equals "1" "$(code "$d")" "AC-2: exits 1"
assert_equals "1" "$(polls "$d")" "AC-2: polls once"
assert_contains "Blocked:" "$(cat "$d/out")" "AC-2: prints Blocked"

echo ""
echo "=== REQ-002 AC-3: a failed poll counts as no check ==="
d="$(new_repo)"
ENVX="FAKE_GH_POLL_FAIL=1 RAVINTIO_ACTIVATE_CHECK_WAIT=0" activate "$d" --yes
assert_equals "1" "$(code "$d")" "AC-3: exits 1"
assert_contains "Blocked:" "$(cat "$d/out")" "AC-3: prints Blocked"
assert_not_contains "pr merge" "$(cat "$d/gh.log")" "AC-3: no merge call"

print_summary
