#!/usr/bin/env bash
# Tests for feature 0000641-local-web-console, req-003 and req-006.
#
# console.mjs serves the console on 127.0.0.1 only. Every request needs the token, every POST
# needs a same-origin Origin header, and --read-only turns off every control.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

CONSOLE="$SCRIPT_DIR/../scripts/console.mjs"
STATUS="$SCRIPT_DIR/../scripts/initiative-status.mjs"
WORK="$(mktemp -d)"
PIDS=""
cleanup() {
  local p
  for p in $PIDS; do kill "$p" 2>/dev/null || true; done
  rm -rf "$WORK"
}
trap cleanup EXIT

make_repo() {
  local d="$WORK/$1"
  mkdir -p "$d/plan/current-initiative" "$d/plan/.initiative-control"
  printf -- '---\nstatus: active\nposition: 1\n---\n# Initiative\n\n## Steps\n\n| Step | Feature id | Title | Bump | Version | Status |\n|---|---|---|---|---|---|\n| 1 | 0000001-a | A | minor | 1.0.0 | pending |\n' > "$d/plan/current-initiative/initiative.md"
  echo "$d"
}

# start_console <root> [args...]: starts the console. Sets URL, BASE, TOKEN, and CPID.
start_console() {
  local root="$1"; shift
  local out="$WORK/out.$RANDOM"
  # A fake gh keeps the poller offline.
  mkdir -p "$WORK/bin"; printf '#!/bin/sh\necho "[]"\n' > "$WORK/bin/gh"; chmod +x "$WORK/bin/gh"
  PATH="$WORK/bin:$PATH" node "$CONSOLE" --root "$root" --port 0 "$@" > "$out" 2>&1 &
  CPID=$!; PIDS="$PIDS $CPID"
  local i
  for i in $(seq 1 50); do grep -q '^Console: http' "$out" 2>/dev/null && break; sleep 0.1; done
  URL="$(grep -m1 '^Console: http' "$out" | sed 's/^Console: //')"
  BASE="${URL%%/\?*}"
  TOKEN="${URL##*token=}"
}

# code <curl args...>: prints the HTTP status.
code() { curl -s -o /dev/null -w '%{http_code}' "$@"; }

echo ""
echo "=== REQ-003 AC-1: a missing or wrong token gets 403 ==="
R="$(make_repo a)"
start_console "$R"
assert_contains "http://127.0.0.1:" "$URL" "the start line prints a loopback URL"
assert_equals "true" "$([ "${#TOKEN}" -ge 32 ] && echo true || echo false)" "AC-1: the token holds at least 32 characters"
assert_equals "403" "$(code "$BASE/api/status")" "AC-1: no token gets 403"
assert_equals "403" "$(code "$BASE/api/status?token=wrong")" "AC-1: a wrong token gets 403"
BODY="$(curl -s "$BASE/api/status")"
assert_not_contains "initiative" "$BODY" "AC-1: the 403 body holds no run data"
assert_equals "200" "$(code "$BASE/api/status?token=$TOKEN")" "AC-1: the right token gets 200"
assert_equals "200" "$(code -H "X-Console-Token: $TOKEN" "$BASE/api/health")" "AC-1: the header form of the token gets 200"

echo ""
echo "=== REQ-003 AC-2: a POST with a foreign Origin gets 403 and runs nothing ==="
J='Content-Type: application/json'
assert_equals "403" "$(code -X POST -H "$J" -H 'Origin: http://evil.example' "$BASE/api/pause?token=$TOKEN")" "AC-2: a foreign Origin gets 403"
assert_equals "403" "$(code -X POST -H "$J" "$BASE/api/pause?token=$TOKEN")" "AC-2: no Origin gets 403"
assert_equals "no" "$([ -e "$R/plan/.initiative-control/pause" ] && echo yes || echo no)" "AC-2: no script ran"
assert_equals "403" "$(code -H 'Origin: http://evil.example' "$BASE/api/status?token=$TOKEN")" "AC-2: a GET with a foreign Origin gets 403"
assert_equals "403" "$(code -H 'Host: evil.example' "$BASE/api/status?token=$TOKEN")" "AC-2: a foreign Host gets 403"
PORT="${BASE##*:}"
assert_equals "200" "$(code -X POST -H "$J" -H "Origin: http://127.0.0.1:$PORT" -d '{}' "$BASE/api/pause?token=$TOKEN")" "AC-2: the own Origin gets 200"
assert_equals "yes" "$([ -e "$R/plan/.initiative-control/pause" ] && echo yes || echo no)" "AC-2: the pause file exists"
assert_equals "415" "$(code -X POST -H 'Content-Type: text/plain' -H "Origin: http://127.0.0.1:$PORT" -d '{}' "$BASE/api/pause/cancel?token=$TOKEN")" "AC-2: a non-JSON POST gets 415"
assert_equals "200" "$(code -X POST -H "$J" -H "Origin: http://127.0.0.1:$PORT" -d '{}' "$BASE/api/pause/cancel?token=$TOKEN")" "AC-2: cancel gets 200"
for path in merge resume prompt edit; do
  assert_equals "404" "$(code -X POST -H "$J" -H "Origin: http://127.0.0.1:$PORT" -d '{}' "$BASE/api/$path?token=$TOKEN")" "AC-2: POST /api/$path gets 404"
done

echo ""
echo "=== REQ-003 AC-3: the server listens on the loopback address only ==="
LISTEN="$(lsof -nP -a -p "$CPID" -iTCP -sTCP:LISTEN 2>/dev/null | awk 'NR>1 {print $9}')"
if [ -n "$LISTEN" ]; then
  assert_equals "127.0.0.1:$PORT" "$LISTEN" "AC-3: the bound address is 127.0.0.1"
else
  assert_equals "127.0.0.1" "$(node -e 'const u = new URL(process.argv[1]); process.stdout.write(u.hostname)' "$URL")" "AC-3: the URL names 127.0.0.1 (lsof is not available)"
fi
HOSTOUT="$(node "$CONSOLE" --host 0.0.0.0 2>&1)"; HOSTCODE=$?
assert_equals "1" "$HOSTCODE" "AC-3: --host stops the start with exit 1"
assert_contains "127.0.0.1 only" "$HOSTOUT" "AC-3: the message names the loopback rule"

echo ""
echo "=== The status matches the status script, and the page is served ==="
SJSON="$(curl -s "$BASE/api/status?token=$TOKEN")"
CLI="$(node "$STATUS" --root "$R")"
assert_contains "merged 0, ready 0, running 0, pending 1 of 1" "$CLI" "the script counts"
assert_equals "1" "$(node -e 'process.stdout.write(String(JSON.parse(process.argv[1]).counts.pending))' "$SJSON")" "the console counts match"
PAGE="$(curl -s "$BASE/?token=$TOKEN")"
assert_contains "RAVINTIO Zero console" "$PAGE" "the page is served"
EVENTS="$(curl -s -m 2 "$BASE/api/events?token=$TOKEN" || true)"
assert_contains "event: snapshot" "$EVENTS" "the event stream sends a snapshot"
assert_equals "0" "$(grep -c "innerHTML\|document.write\|eval(" "$SCRIPT_DIR/../scripts/console-page.html")" "the page builds its DOM with text nodes only"
assert_equals "0" "$(grep -c "https\?://" "$SCRIPT_DIR/../scripts/console-page.html")" "the page loads nothing from another host"

echo ""
echo "=== REQ-006 AC-1: read-only mode turns off every control ==="
RO="$(make_repo ro)"
start_console "$RO" --read-only
PORT="${BASE##*:}"
assert_equals "403" "$(code -X POST -H "$J" -H "Origin: http://127.0.0.1:$PORT" -d '{}' "$BASE/api/pause?token=$TOKEN")" "AC-1: a pause gets 403"
assert_equals "no" "$([ -e "$RO/plan/.initiative-control/pause" ] && echo yes || echo no)" "AC-1: no file changes"
assert_equals "true" "$(curl -s "$BASE/api/status?token=$TOKEN" | node -e 'let s="";process.stdin.on("data",c=>s+=c).on("end",()=>process.stdout.write(String(JSON.parse(s).readOnly)))')" "AC-1: the status says read-only"

echo ""
echo "=== REQ-006 AC-2: the gated run view ==="
G="$WORK/g"; mkdir -p "$G/plan/current"
printf '# Build Log - 0000009-gated\n\n### P0: Discovery\n- Complete: P0\n### P2: Implement\n' > "$G/plan/current/build-log.md"
start_console "$G"
GJSON="$(curl -s "$BASE/api/status?token=$TOKEN")"
assert_equals "P2" "$(node -e 'process.stdout.write(JSON.parse(process.argv[1]).run.phase)' "$GJSON")" "AC-2: the run is in phase P2"
assert_equals "0000009-gated" "$(node -e 'process.stdout.write(JSON.parse(process.argv[1]).run.featureId)' "$GJSON")" "AC-2: the run names its feature"
N="$WORK/n"; mkdir -p "$N"
start_console "$N"
NJSON="$(curl -s "$BASE/api/status?token=$TOKEN")"
assert_equals "null" "$(node -e 'process.stdout.write(String(JSON.parse(process.argv[1]).run))' "$NJSON")" "AC-2: with no run the value is null"

echo ""
echo "=== REQ-006 AC-3: health lists each worktree ==="
H="$(make_repo h)"
mkdir -p "$H/plan/.initiative-worktrees/step-1/.t" "$H/plan/.initiative-worktrees/step-2"
head -c 2048 /dev/zero > "$H/plan/.initiative-worktrees/step-1/file.bin"
head -c 1024 /dev/zero > "$H/plan/.initiative-worktrees/step-1/.t/scratch.bin"
start_console "$H"
HJSON="$(curl -s "$BASE/api/health?token=$TOKEN")"
assert_equals "2" "$(node -e 'process.stdout.write(String(JSON.parse(process.argv[1]).worktrees.length))' "$HJSON")" "AC-3: two worktrees"
assert_equals "3072" "$(node -e 'process.stdout.write(String(JSON.parse(process.argv[1]).worktrees.find(w => w.name === "step-1").bytes))' "$HJSON")" "AC-3: the worktree size counts its temp folder"
assert_equals "1024" "$(node -e 'process.stdout.write(String(JSON.parse(process.argv[1]).worktrees.find(w => w.name === "step-1").tempBytes))' "$HJSON")" "AC-3: the temp folder size shows apart"
assert_equals "number" "$(node -e 'process.stdout.write(typeof JSON.parse(process.argv[1]).freeBytes)' "$HJSON")" "AC-3: the free disk space is a number"

print_summary
