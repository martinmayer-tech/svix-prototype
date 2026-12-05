#!/usr/bin/env bash
# Tests for feature 0000641-local-web-console, req-004 and req-005.
#
# console-control.mjs runs the scripts that the coordinator runs: initiative-pause.mjs,
# initiative-run.mjs, and initiative-queue.mjs. It adds no other control.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

PAUSE="$SCRIPT_DIR/../scripts/initiative-pause.mjs"
QUEUE="$SCRIPT_DIR/../scripts/initiative-queue.mjs"
CONTROL="$SCRIPT_DIR/../scripts/console-control.mjs"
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

# ctl <root> <function> [json args]: prints { status, body } as JSON.
ctl() {
  node --input-type=module -e '
    const m = await import(process.argv[1]);
    const c = m.createControls(process.argv[2], JSON.parse(process.argv[4] || "{}"));
    const r = await c[process.argv[3]](...(process.argv[5] ? JSON.parse(process.argv[5]) : []));
    process.stdout.write(JSON.stringify(r));
  ' "$CONTROL" "$1" "$2" "${4:-}" "${3:-}" 2>&1
}

jget() { node -e 'const x = JSON.parse(process.argv[1]); const v = eval(process.argv[2]); process.stdout.write(typeof v === "string" ? v : JSON.stringify(v));' "$1" "$2"; }

echo ""
echo "=== REQ-004 AC-1: pause writes the file the script writes, and cancel removes it ==="
A="$(make_repo a)"
B="$(make_repo b)"
node "$PAUSE" request --root "$B" > /dev/null 2>&1
R="$(ctl "$A" pause)"
assert_equals "200" "$(jget "$R" 'x.status')" "AC-1: pause answers 200"
SHAPE_A="$(sed -E 's/[0-9]/N/g' "$A/plan/.initiative-control/pause")"
SHAPE_B="$(sed -E 's/[0-9]/N/g' "$B/plan/.initiative-control/pause")"
assert_equals "$SHAPE_B" "$SHAPE_A" "AC-1: the pause file has the shape of the script's file"
R="$(ctl "$A" cancelPause)"
assert_equals "200" "$(jget "$R" 'x.status')" "AC-1: cancel answers 200"
assert_equals "no" "$([ -e "$A/plan/.initiative-control/pause" ] && echo yes || echo no)" "AC-1: cancel removes the file"
R="$(ctl "$A" cancelPause)"
assert_equals "200" "$(jget "$R" 'x.status')" "AC-1: cancel with no pause file still answers 200"

echo ""
echo "=== REQ-004 AC-2: start refuses a lock and starts the driver otherwise ==="
S="$(make_repo s)"
sleep 60 & LOCKPID=$!; PIDS="$PIDS $LOCKPID"
printf '%s\n' "$LOCKPID" > "$S/plan/.initiative-runner.lock"
FAKE="$WORK/fake-driver.mjs"
printf 'import { writeFileSync } from "node:fs";\nwriteFileSync(process.argv[3] + "/started", process.argv.slice(2).join(" "));\n' > "$FAKE"
R="$(ctl "$S" driverStart "" "{\"driverScript\":\"$FAKE\"}")"
assert_equals "409" "$(jget "$R" 'x.status')" "AC-2: a live lock answers 409"
assert_equals "no" "$([ -e "$S/started" ] && echo yes || echo no)" "AC-2: no process starts"
rm "$S/plan/.initiative-runner.lock"
R="$(ctl "$S" driverStart "" "{\"driverScript\":\"$FAKE\"}")"
assert_equals "200" "$(jget "$R" 'x.status')" "AC-2: no lock answers 200"
for _ in 1 2 3 4 5 6 7 8 9 10; do [ -e "$S/started" ] && break; sleep 0.3; done
assert_contains "--root $S" "$(cat "$S/started" 2>/dev/null)" "AC-2: the driver starts with --root"

echo ""
echo "=== REQ-004 AC-3: stop signals the lock pid only, and only with confirm ==="
T="$(make_repo t)"
sleep 60 & DRIVERPID=$!; PIDS="$PIDS $DRIVERPID"
sleep 60 & STEPPID=$!; PIDS="$PIDS $STEPPID"
printf '%s\n' "$DRIVERPID" > "$T/plan/.initiative-runner.lock"
mkdir -p "$T/plan/.initiative-control/step-1"; printf '%s\n' "$STEPPID" > "$T/plan/.initiative-control/step-1/running"
R="$(ctl "$T" driverStop "[{}]")"
assert_equals "400" "$(jget "$R" 'x.status')" "AC-3: a stop without confirm answers 400"
assert_equals "yes" "$(kill -0 "$DRIVERPID" 2>/dev/null && echo yes || echo no)" "AC-3: the driver pid still runs"
R="$(ctl "$T" driverStop "[{\"confirm\":true}]")"
assert_equals "200" "$(jget "$R" 'x.status')" "AC-3: a stop with confirm answers 200"
wait "$DRIVERPID" 2>/dev/null
assert_equals "no" "$(kill -0 "$DRIVERPID" 2>/dev/null && echo yes || echo no)" "AC-3: the lock pid got the signal"
assert_equals "yes" "$(kill -0 "$STEPPID" 2>/dev/null && echo yes || echo no)" "AC-3: the step pid got none"
rm "$T/plan/.initiative-runner.lock"
R="$(ctl "$T" driverStop "[{\"confirm\":true}]")"
assert_equals "409" "$(jget "$R" 'x.status')" "AC-3: a stop with no lock answers 409"

echo ""
echo "=== REQ-005 AC-1: a queue item that the queue script lists ==="
Q="$(make_repo q)"
R="$(ctl "$Q" queueAdd "[{\"step\":5,\"name\":\"note-1\",\"destination\":\"plan/notes/note.md\",\"content\":\"Do the thing.\"}]")"
assert_equals "200" "$(jget "$R" 'x.status')" "AC-1: the item answers 200"
OUT="$(node "$QUEUE" list --step 5 --root "$Q" 2>&1)"
assert_equals "$(printf 'note-1\tplan/notes/note.md')" "$OUT" "AC-1: the queue script lists the item"
R="$(ctl "$Q" queueAdd "[{\"step\":5,\"name\":\"note-1\",\"destination\":\"plan/notes/note.md\",\"content\":\"x\"}]")"
assert_equals "409" "$(jget "$R" 'x.status')" "AC-1: a repeated name answers 409"
for bad in '"destination":"../x.md"' '"destination":"/etc/passwd"' '"destination":"docs/x.md"' '"destination":"plan/.initiative-control/pause"' '"name":"a/b"' '"step":0'; do
  body="{\"step\":5,\"name\":\"ok-2\",\"destination\":\"plan/n.md\",\"content\":\"x\"}"
  key="${bad%%:*}"
  body="$(node -e 'const b = JSON.parse(process.argv[1]); const [k, v] = [process.argv[2].replace(/"/g, ""), JSON.parse(process.argv[3])]; b[k] = v; process.stdout.write(JSON.stringify(b));' "$body" "$key" "${bad#*:}")"
  R="$(ctl "$Q" queueAdd "[$body]")"
  assert_equals "400" "$(jget "$R" 'x.status')" "AC-1: $bad answers 400"
done
assert_equals "note-1" "$(ls "$Q/plan/.initiative-queue")" "AC-1: a refused item writes nothing"

echo ""
echo "=== REQ-005 AC-2: drain and an empty drain ==="
R="$(ctl "$Q" queueDrain "[5]")"
assert_equals "200" "$(jget "$R" 'x.status')" "AC-2: drain answers 200"
assert_contains "drained: note-1" "$(jget "$R" 'x.body.output')" "AC-2: the first drain removes the item"
R="$(ctl "$Q" queueDrain "[5]")"
assert_contains "drained: none" "$(jget "$R" 'x.body.output')" "AC-2: the second drain finds nothing"
R="$(ctl "$Q" queueDrain "[\"x\"]")"
assert_equals "400" "$(jget "$R" 'x.status')" "AC-2: a bad step answers 400"

echo ""
echo "=== REQ-005 AC-3: the module offers no merge, resume, prompt, or edit ==="
NAMES="$(node --input-type=module -e 'const m = await import(process.argv[1]); process.stdout.write(Object.keys(m.createControls(process.argv[2])).sort().join(","));' "$CONTROL" "$A")"
assert_equals "cancelPause,driverStart,driverStop,pause,queueAdd,queueDrain" "$NAMES" "AC-3: exactly six controls"
R="$(ctl "$A" pause "" "{\"readOnly\":true}")"
assert_equals "403" "$(jget "$R" 'x.status')" "AC-3: read-only answers 403"

print_summary
