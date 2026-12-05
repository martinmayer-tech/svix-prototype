#!/usr/bin/env bash
# Tests for feature 0000621-working-step-sandbox, REQ-001: with RAVINTIO_STEP_SANDBOX=1 the driver
# passes sandbox settings to each step session, and a resume keeps them.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
unset RAVINTIO_INITIATIVE_ROOT RAVINTIO_INITIATIVE_CONTROL RAVINTIO_INITIATIVE_QUEUE

DRIVER="$SCRIPT_DIR/../scripts/initiative-run.mjs"
WORK="$(mktemp -d -t ravintio_0000621_req001_XXXXXX)"
trap 'chmod -R u+w "$WORK" 2>/dev/null; rm -rf "$WORK"' EXIT
trap 'exit 143' TERM
trap 'exit 130' INT HUP
source "$SCRIPT_DIR/helpers/scheduler-fixture.sh"
source "$SCRIPT_DIR/helpers/sandbox-serial.sh"

# json_get <json> <js expression on x>: prints the value, or nothing on a parse error.
json_get() {
  node -e 'try { const x = JSON.parse(process.argv[1]); const v = eval(process.argv[2]); process.stdout.write(typeof v === "string" ? v : JSON.stringify(v)); } catch {}' "$1" "$2"
}
norm() { printf '%s' "${1#/private}"; }

echo ""
echo "=== REQ-001 AC-1, AC-2: the settings name the host, the socket, and the write folders ==="
R="$(make_repo on 1 '1||' '2||1')"
export RAVINTIO_STEP_SANDBOX=1 SSH_AUTH_SOCK=/run/agent-0000621.sock; run_sched "$R"; unset RAVINTIO_STEP_SANDBOX SSH_AUTH_SOCK
SETTINGS="$(stub_env "$R" 2 SETTINGS)"
assert_equals "0" "$CODE" "REQ-001 AC-1: driver exits 0"
assert_equals "true" "$(json_get "$SETTINGS" 'x.sandbox.enabled')" "REQ-001 AC-1: the sandbox is enabled"
assert_equals "false" "$(json_get "$SETTINGS" 'x.sandbox.allowUnsandboxedCommands')" "REQ-001 AC-1: unsandboxed commands stay off"
assert_equals '["github.com"]' "$(json_get "$SETTINGS" 'x.sandbox.network.allowedDomains')" "REQ-001 AC-1: the network allowlist names github.com"
assert_equals '["/run/agent-0000621.sock"]' "$(json_get "$SETTINGS" 'x.sandbox.network.allowUnixSockets')" "REQ-001 AC-2: the SSH agent socket is allowed"
WT="$(norm "$(stub_env "$R" 2 cwd)")"
WRITES="$(json_get "$SETTINGS" 'x.sandbox.filesystem.allowWrite.map((p) => p.replace(/^\/private/, ""))')"
assert_contains "\"$WT\"" "$WRITES" "REQ-001 AC-2: the worktree is writable"
assert_contains "\"$WT/.t\"" "$WRITES" "REQ-001 AC-2: the step temp folder is writable"
assert_contains "plan/.initiative-control/step-2\"" "$WRITES" "REQ-001 AC-2: the control folder is writable"
assert_contains "/.git\"" "$WRITES" "REQ-001 AC-2: the git common folder is writable"

echo ""
echo "=== REQ-001 AC-2: an empty SSH_AUTH_SOCK lists no socket ==="
R="$(make_repo nosock 1 '1||' '2||1')"
export RAVINTIO_STEP_SANDBOX=1 SSH_AUTH_SOCK=; run_sched "$R"; unset RAVINTIO_STEP_SANDBOX SSH_AUTH_SOCK
SETTINGS="$(stub_env "$R" 2 SETTINGS)"
assert_equals "[]" "$(json_get "$SETTINGS" 'x.sandbox.network.allowUnixSockets')" "REQ-001 AC-2: no socket is listed"

echo ""
echo "=== REQ-001 AC-3: a resume passes the same --settings value ==="
R="$(sandbox_fixture resume)"
sandbox_run "$R" RAVINTIO_STEP_SANDBOX=1 SSH_AUTH_SOCK=/run/agent-0000621.sock
assert_equals "0" "$CODE" "REQ-001 AC-3: driver exits 0 at delivery"
FIRST="$(call_arg_after "$R" 1 --settings)"
SECOND="$(call_arg_after "$R" 2 --settings)"
assert_equals "true" "$(json_get "$FIRST" 'x.sandbox.enabled')" "REQ-001 AC-3: the first call has settings"
assert_equals "$FIRST" "$SECOND" "REQ-001 AC-3: the resume call has the same settings"
assert_equals "sess-abc12345" "$(call_arg_after "$R" 2 --resume)" "REQ-001 AC-3: the second call is a resume"

print_summary
