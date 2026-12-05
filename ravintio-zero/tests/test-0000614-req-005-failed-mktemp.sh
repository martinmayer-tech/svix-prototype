#!/usr/bin/env bash
# Tests for feature 0000614-step-temp-variable, REQ-005: a workspace helper stops the suite when
# mktemp returns nothing, so a suite never runs in the current folder or in / (0000608).
#
# On 2026-11-26 mktemp failed in two step sessions. The workspace path came back empty, the helper
# committed its fixtures into the step branch, and one suite ran grep from / for 13 hours.
# Each case puts a mktemp that returns nothing first on PATH. It then runs the real
# make_workspace function of one suite, copied out of the file, in a victim repo, and checks that the
# run stops, commits nothing, and runs no grep. A grep that logs its calls sits next to the stub.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

WORK="$(mktemp -d -t ravintio_0000614_req005_XXXXXX)"
trap 'rm -rf "$WORK"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT HUP

STUB="$WORK/stub"
mkdir -p "$STUB"
printf '#!/bin/sh\nexit 1\n' > "$STUB/mktemp"
printf '#!/bin/sh\necho "$@" >> "%s/grep.log"\nexec /usr/bin/grep "$@"\n' "$WORK" > "$STUB/grep"
chmod +x "$STUB/mktemp" "$STUB/grep"
[ -x /usr/bin/grep ] || { echo "SKIP: no /usr/bin/grep"; print_summary; exit 0; }

VICTIM="$WORK/victim"
mkdir -p "$VICTIM"
git -C "$VICTIM" init -q >/dev/null 2>&1
git -C "$VICTIM" -c user.email=t@example.com -c user.name=t -c commit.gpgsign=false commit -q --allow-empty -m "start" >/dev/null 2>&1
commits() { git -C "$VICTIM" rev-list --count HEAD 2>/dev/null; }
untracked() { git -C "$VICTIM" status --porcelain | wc -l | tr -d ' '; }

# Runs the make_workspace function of one suite with the stubs first on PATH. Prints the exit code.
run_helper() {
  local file="$1" fn
  fn="$(sed -n '/^make_workspace()/,/^}/p' "$file")"
  : > "$WORK/grep.log"
  (
    cd "$VICTIM" || exit 99
    PATH="$STUB:$PATH" ZERO_DIR="$WORK/no-such-pack" bash -c '
      set -uo pipefail
      source "$1/helpers/assert.sh"
      eval "$2"
      WS=$(make_workspace)
      cd "$WS"
      grep -rl probe . >/dev/null 2>&1
      echo REACHED
    ' _ "$SCRIPT_DIR" "$fn" > "$WORK/out.txt" 2> "$WORK/err.txt"
  )
  echo $?
}

echo ""
echo "=== REQ-005 AC-1: an empty workspace stops each suite that makes one ==="
COUNT=0
for f in "$SCRIPT_DIR"/test-*.sh "$SCRIPT_DIR"/regression/test-*.sh; do
  grep -q '^make_workspace()' "$f" 2>/dev/null || continue
  [ "$f" = "$SCRIPT_DIR/$(basename "$0")" ] && continue
  COUNT=$((COUNT + 1))
  name="${f#"$SCRIPT_DIR"/}"
  BEFORE="$(commits)"
  CODE="$(run_helper "$f")"
  [ "$CODE" != "0" ] && echo "  PASS: REQ-005 AC-1: $name exits non-zero" || assert_equals "nonzero" "$CODE" "REQ-005 AC-1: $name exits non-zero"
  assert_not_contains "REACHED" "$(cat "$WORK/out.txt")" "REQ-005 AC-1: $name stops before the first step"
  assert_contains "mktemp" "$(cat "$WORK/err.txt")" "REQ-005 AC-1: $name names the failed call"
  assert_equals "$BEFORE" "$(commits)" "REQ-005 AC-2: $name makes no commit"
  assert_equals "0" "$(untracked)" "REQ-005 AC-2: $name leaves no file in the current folder"
  assert_equals "0" "$(wc -l < "$WORK/grep.log" | tr -d ' ')" "REQ-005 AC-2: $name runs no grep"
done
assert_equals "yes" "$([ "$COUNT" -ge 19 ] && echo yes || echo no)" "REQ-005: the check covers every workspace helper ($COUNT found)"

echo ""
echo "=== REQ-005 AC-1: commit_workspace_pack refuses an empty path ==="
BEFORE="$(commits)"
(cd "$VICTIM" && PATH="$STUB:$PATH" bash -c 'set -uo pipefail; source "$1/helpers/assert.sh"; commit_workspace_pack ""; echo REACHED' _ "$SCRIPT_DIR" > "$WORK/out.txt" 2> "$WORK/err.txt")
CODE=$?
[ "$CODE" != "0" ] && echo "  PASS: REQ-005 AC-1: commit_workspace_pack exits non-zero" || assert_equals "nonzero" "$CODE" "REQ-005 AC-1: commit_workspace_pack exits non-zero"
assert_equals "$BEFORE" "$(commits)" "REQ-005 AC-2: commit_workspace_pack makes no commit in the current folder"

print_summary
