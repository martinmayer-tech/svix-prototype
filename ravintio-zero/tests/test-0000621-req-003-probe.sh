#!/usr/bin/env bash
# Tests for feature 0000621-working-step-sandbox, REQ-003: the probe script prints the Claude Code
# version, one line per check, and exits 0 only when every check passes.
#
# A stub claude stands in for the session. It prints its arguments, so the test can check that the
# probe never echoes the SSH agent socket path. The probe works in a scratch clone of a scratch repo
# with a bare origin. Nothing reaches the network.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
unset RAVINTIO_INITIATIVE_ROOT RAVINTIO_INITIATIVE_CONTROL RAVINTIO_INITIATIVE_QUEUE

PROBE="$SCRIPT_DIR/../scripts/step-sandbox-probe.mjs"
WORK="$(mktemp -d -t ravintio_0000621_req003_XXXXXX)"
trap 'chmod -R u+w "$WORK" 2>/dev/null; rm -rf "$WORK"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT HUP

mkdir -p "$WORK/bin"
cat > "$WORK/bin/claude" <<'STUB'
#!/usr/bin/env bash
if [ "${1:-}" = "--version" ]; then echo "9.9.9 (Claude Code)"; exit 0; fi
printf 'ARGS %s\n' "$*"
for c in push mktemp write-tmp write-home; do
  v="STUB_$(printf '%s' "$c" | tr '-' '_')"
  printf 'RESULT %s %s\n' "$c" "${!v:-PASS}"
done
STUB
chmod +x "$WORK/bin/claude"

git init -q --bare -b main "$WORK/origin.git"
git init -q -b main "$WORK/repo"
git -C "$WORK/repo" config user.email t@example.com
git -C "$WORK/repo" config user.name Test
git -C "$WORK/repo" config commit.gpgsign false
printf 'x\n' > "$WORK/repo/f.txt"
git -C "$WORK/repo" add f.txt
git -C "$WORK/repo" commit -q -m first
git -C "$WORK/repo" remote add origin "$WORK/origin.git"
git -C "$WORK/repo" push -q origin main

probe() {
  OUT="$(cd "$WORK" && PATH="$WORK/bin:$PATH" CLAUDE_BIN="$WORK/bin/claude" node "$PROBE" --repo "$WORK/repo" --feature-id 0000621-test "$@" 2>"$WORK/err.txt")"
  CODE=$?
}

echo ""
echo "=== REQ-003 AC-1: one line per check, and exit 0 when all pass ==="
probe
assert_equals "0" "$CODE" "REQ-003 AC-1: exit 0"
assert_equals "step-sandbox-probe: Claude Code 9.9.9 (Claude Code)" "$(printf '%s\n' "$OUT" | sed -n 1p)" "REQ-003 AC-1: the first line names the version"
for c in push mktemp write-tmp write-home; do
  assert_contains "$c: PASS" "$OUT" "REQ-003 AC-1: the $c line holds PASS"
done
assert_contains "wall clock:" "$OUT" "REQ-003 AC-1: the probe prints its wall clock"

echo ""
echo "=== REQ-003 AC-2: a failed check fails the probe ==="
STUB_push=FAIL probe
assert_equals "1" "$CODE" "REQ-003 AC-2: exit 1"
assert_contains "push: FAIL" "$OUT" "REQ-003 AC-2: the push line holds FAIL"
assert_contains "mktemp: PASS" "$OUT" "REQ-003 AC-2: the other lines keep their results"

echo ""
echo "=== REQ-003 AC-2: a check the session did not report counts as FAIL ==="
cat > "$WORK/bin/claude" <<'STUB'
#!/usr/bin/env bash
if [ "${1:-}" = "--version" ]; then echo "9.9.9 (Claude Code)"; exit 0; fi
printf 'RESULT push PASS\n'
STUB
probe
assert_equals "1" "$CODE" "REQ-003 AC-2: exit 1 with missing lines"
assert_contains "mktemp: FAIL" "$OUT" "REQ-003 AC-2: a missing check holds FAIL"

echo ""
echo "=== REQ-003 AC-3: the probe never prints the socket path ==="
cat > "$WORK/bin/claude" <<'STUB'
#!/usr/bin/env bash
if [ "${1:-}" = "--version" ]; then echo "9.9.9 (Claude Code)"; exit 0; fi
printf 'ARGS %s\n' "$*"
printf 'RESULT push PASS\nRESULT mktemp PASS\nRESULT write-tmp PASS\nRESULT write-home PASS\n'
STUB
OUT="$(cd "$WORK" && SSH_AUTH_SOCK=/run/agent-0000621-secret.sock PATH="$WORK/bin:$PATH" CLAUDE_BIN="$WORK/bin/claude" node "$PROBE" --repo "$WORK/repo" --feature-id 0000621-test 2>"$WORK/err.txt")"
assert_not_contains "agent-0000621-secret" "$OUT" "REQ-003 AC-3: stdout does not hold the socket path"
assert_not_contains "agent-0000621-secret" "$(cat "$WORK/err.txt")" "REQ-003 AC-3: stderr does not hold the socket path"

echo ""
echo "=== REQ-003: the probe leaves no branch on origin ==="
assert_equals "" "$(git --git-dir="$WORK/origin.git" branch --list 'probe/*')" "REQ-003: no probe branch on origin"

echo ""
echo "=== REQ-003: a bad option stops the probe with exit 2 ==="
OUT="$(cd "$WORK" && node "$PROBE" --feature-id 'bad id;' 2>&1)"
assert_equals "2" "$?" "REQ-003: a bad feature id exits 2"

print_summary
