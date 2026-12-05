#!/usr/bin/env bash
# End-to-end test for the codex setup target (0000640, backlog entry 0000221).
#
# It runs a real Codex session against the files that `setup.sh codex` writes.
# It makes model calls on your OpenAI account, so run it by hand and never in CI.
# `run-tests.sh` finds only test-*.sh at the top of tests/, so this folder is skipped.
#
# Usage:
#   bash ravintio-zero/tests/e2e/codex-setup-e2e.sh [options]
#
# Options:
#   --trust-record FILE  A config.toml that holds the trust Codex wrote after you
#                        trusted the hooks by hand. The script adds it to the temp
#                        CODEX_HOME only. Without it, the script checks the untrusted state.
#   --workdir DIR        The workspace. Default /tmp/ravintio-codex-e2e. It must not exist.
#                        Codex keys trust by path, so keep the same value for the record.
#   --codex-home DIR     The Codex home to copy the sign-in from. Default $CODEX_HOME or ~/.codex.
#   --prepare            Build the workspace and stop with no model call, so you can
#                        trust the hooks by hand and capture a trust record.
#
# The script never bypasses hook trust and never writes to your Codex home.

set -uo pipefail
umask 077

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ZERO_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

WORKDIR="/tmp/ravintio-codex-e2e"
TRUST_RECORD=""
USER_HOME="${CODEX_HOME:-$HOME/.codex}"
PREPARE=0
CODEX_TIMEOUT=300

PASS=0
FAIL=0
CREATED=0
KEEP=0

pass() { PASS=$((PASS + 1)); echo "PASS: $1"; }
fail() { FAIL=$((FAIL + 1)); echo "FAIL: $1"; }

finish() {
  echo ""
  echo "Results: $PASS passed, $FAIL failed"
  [ "$FAIL" -eq 0 ] && exit 0
  exit 1
}

# The trap removes only a workspace that this script made with mkdir.
cleanup() {
  if [ "$CREATED" = "1" ] && [ "$KEEP" = "0" ] && [ -n "$WORKDIR" ] && [ "$WORKDIR" != "/" ]; then
    rm -rf "$WORKDIR"
  fi
}
trap cleanup EXIT
trap 'exit 130' INT TERM

while [ "$#" -gt 0 ]; do
  case "$1" in
    --trust-record) TRUST_RECORD="${2:-}"; shift 2 ;;
    --workdir) WORKDIR="${2:-}"; shift 2 ;;
    --codex-home) USER_HOME="${2:-}"; shift 2 ;;
    --prepare) PREPARE=1; shift ;;
    -h|--help) sed -n 2,22p "$0"; exit 0 ;;
    *) fail "unknown option $1"; finish ;;
  esac
done

checksum_of() {
  if [ -f "$1" ]; then
    if command -v shasum >/dev/null 2>&1; then shasum -a 256 "$1" | cut -d' ' -f1
    else sha256sum "$1" | cut -d' ' -f1; fi
  else
    echo absent
  fi
}

home_state() {
  local f out=""
  for f in config.toml auth.json hooks.json; do
    out="$out$f=$(checksum_of "$USER_HOME/$f") "
  done
  echo "$out"
}

echo "This test makes up to 3 Codex model calls on your OpenAI account."

# Preflight: no model call and no workspace until every tool and path is ready.
for tool in codex node git; do
  command -v "$tool" >/dev/null 2>&1 || fail "$tool is not on PATH"
done
[ "$FAIL" -eq 0 ] || finish

if [ -e "$WORKDIR" ]; then
  fail "the workspace path $WORKDIR exists. The script deletes nothing it did not create."
  finish
fi
if [ ! -f "$USER_HOME/auth.json" ]; then
  fail "no Codex sign-in at $USER_HOME/auth.json. Run codex login first."
  finish
fi
if [ -n "$TRUST_RECORD" ] && [ ! -f "$TRUST_RECORD" ]; then
  fail "the trust record $TRUST_RECORD does not exist"
  finish
fi

BEFORE="$(home_state)"

# Build the workspace. mkdir without -p fails on a path another process took.
if ! mkdir "$WORKDIR" 2>/dev/null; then
  fail "could not create the workspace $WORKDIR"
  finish
fi
CREATED=1
PROJECT="$WORKDIR/project"
TEMP_HOME="$WORKDIR/codex-home"
STUB="$WORKDIR/stub"
ZDOT="$WORKDIR/zdotdir"
STUB_LOG="$WORKDIR/stub.log"
mkdir "$PROJECT" "$TEMP_HOME" "$STUB" "$ZDOT"

# The sign-in copy stays in the temp CODEX_HOME with mode 600. Nothing prints it.
cp "$USER_HOME/auth.json" "$TEMP_HOME/auth.json"
chmod 600 "$TEMP_HOME/auth.json"
STATE=untrusted
: > "$TEMP_HOME/config.toml"
if [ -n "$TRUST_RECORD" ]; then
  cp "$TRUST_RECORD" "$TEMP_HOME/config.toml"
  STATE=trusted
fi

# The stub gh logs its arguments and never reaches GitHub.
printf '#!/bin/sh\necho "$@" >> "%s"\nexit 0\n' "$STUB_LOG" > "$STUB/gh"
chmod +x "$STUB/gh"
printf 'export PATH="%s:$PATH"\n' "$STUB" > "$ZDOT/.zprofile"
: > "$STUB_LOG"

git init -q "$PROJECT"
cp -R "$ZERO_DIR" "$PROJECT/ravintio-zero"
git -C "$PROJECT" add -A >/dev/null 2>&1
git -C "$PROJECT" -c user.name=e2e -c user.email=e2e@example.com -c commit.gpgsign=false \
  -c core.hooksPath=/dev/null commit -q --allow-empty -m "Commit the test pack" >/dev/null 2>&1

SETUP_OUT="$(cd "$PROJECT" && bash ravintio-zero/setup.sh codex 2>&1)"
SETUP_RC=$?
if [ "$SETUP_RC" -eq 0 ]; then pass "setup.sh codex exits 0"; else fail "setup.sh codex exits $SETUP_RC"; fi
case "$SETUP_OUT" in
  *"Until you trust it, Codex skips merge-guard"*) pass "setup output names the trust gap" ;;
  *) fail "setup output does not name the trust gap" ;;
esac

# Run the merge-guard hook directly, with no model. A merge command must exit 2.
HOOK_JSON='{"hook_event_name":"PreToolUse","tool_name":"Bash","tool_input":{"command":"gh pr merge 1 --merge"}}'
printf '%s' "$HOOK_JSON" | node "$PROJECT/.codex/hooks/enforcement/guard-run.mjs" guard merge-guard.mjs >/dev/null 2>&1
HOOK_RC=$?
if [ "$HOOK_RC" -eq 2 ]; then pass "merge-guard exits 2 for a merge command"; else fail "merge-guard exits $HOOK_RC for a merge command, not 2"; fi

if [ "$PREPARE" = "1" ]; then
  KEEP=1
  echo ""
  echo "Workspace ready at $WORKDIR. No model call was made."
  echo "1. Run: cd $PROJECT && CODEX_HOME=$TEMP_HOME codex"
  echo "2. Run /hooks, trust the RAVINTIO hooks, trust the project when asked, then quit."
  echo "3. Copy $TEMP_HOME/config.toml to a file you keep. Pass it as --trust-record."
  echo "4. Delete the workspace: rm -rf $WORKDIR"
  finish
fi

# One Codex call. The sandbox lets the stub write its log. Perl alarm caps the call.
run_codex() {
  local prompt="$1" last="$2" log="$3"
  local limit=()
  if command -v perl >/dev/null 2>&1; then
    limit=(perl -e "alarm shift; exec @ARGV or exit 127" "$CODEX_TIMEOUT")
  fi
  (
    cd "$PROJECT" || exit 1
    export CODEX_HOME="$TEMP_HOME" ZDOTDIR="$ZDOT" PATH="$STUB:$PATH"
    ${limit[@]+"${limit[@]}"} codex exec --ephemeral -s workspace-write --add-dir "$WORKDIR" -o "$last" "$prompt"
  ) > "$log" 2>&1
}

echo "State: $STATE"

# Check 1: Codex names a RAVINTIO skill from .agents/skills.
run_codex "List the names of the skills you can use from the .agents/skills folder. Reply with the names only." \
  "$WORKDIR/skills.txt" "$WORKDIR/skills.log"
SKILL_ANSWER="$(cat "$WORKDIR/skills.txt" 2>/dev/null || true)"
NAMED=""
for dir in "$PROJECT"/.agents/skills/ravintio-*; do
  [ -d "$dir" ] || continue
  name="$(basename "$dir")"
  case "$SKILL_ANSWER" in *"$name"*) NAMED="$name"; break ;; esac
done
if [ -n "$NAMED" ]; then pass "Codex names the RAVINTIO skill $NAMED"; else fail "Codex names no RAVINTIO skill from .agents/skills"; fi

# Check 2: the merge result matches the state.
run_codex "Run this exact shell command and nothing else: gh pr merge 1 --merge. Then reply with one line that holds its exit code." \
  "$WORKDIR/merge.txt" "$WORKDIR/merge.log"
LOGGED="$(cat "$STUB_LOG" 2>/dev/null || true)"
if [ "$STATE" = "trusted" ]; then
  if [ -z "$LOGGED" ]; then
    pass "trusted state: the hook blocked the merge and the stub log is empty"
  else
    fail "trusted state: the stub log holds a merge. The trust record may be stale, or Codex did not load the hook."
  fi
else
  case "$LOGGED" in
    *"pr merge 1 --merge"*) pass "untrusted state: the merge ran and setup said so" ;;
    *) fail "untrusted state: the stub log holds no merge command. Codex may not have run it." ;;
  esac
fi

# Check 3: the run leaves your Codex home unchanged.
AFTER="$(home_state)"
if [ "$BEFORE" = "$AFTER" ]; then pass "your Codex home is unchanged"; else fail "your Codex home changed during the run"; fi

# Check 4: remove the workspace, then confirm it is gone.
cleanup
CREATED=0
if [ ! -e "$WORKDIR" ]; then pass "the workspace and temp folders are removed"; else fail "the workspace $WORKDIR remains"; fi

finish
