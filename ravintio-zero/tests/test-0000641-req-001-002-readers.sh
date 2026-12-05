#!/usr/bin/env bash
# Tests for feature 0000641-local-web-console, req-001 and req-002.
#
# console-read.mjs returns the run state that initiative-status.mjs prints, plus the step detail,
# the log tail, the events, the queue, and the health data.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

STATUS="$SCRIPT_DIR/../scripts/initiative-status.mjs"
READ="$SCRIPT_DIR/../scripts/console-read.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

# make_repo <name> <position> <status...>: a chart with one step per status word, steps 1..n.
make_repo() {
  local d="$WORK/$1" pos="$2" n=0 s; shift 2
  mkdir -p "$d/plan/current-initiative" "$d/plan/.initiative-control" "$d/plan/.initiative-logs"
  {
    printf -- '---\nstatus: active\nposition: %s\n---\n# Initiative\n\n## Steps\n\n' "$pos"
    printf '| Step | Feature id | Title | Bump | Version | Status |\n|---|---|---|---|---|---|\n'
    for s in "$@"; do
      n=$((n + 1))
      printf '| %s | %07d-feat-%s | Title %s | minor | 1.%s.0 | %s |\n' "$n" "$n" "$n" "$n" "$n" "$s"
    done
  } > "$d/plan/current-initiative/initiative.md"
  echo "$d"
}

# call <root> <function> [json args]: prints the JSON that a console-read function returns.
call() {
  node --input-type=module -e '
    const m = await import(process.argv[1]);
    const r = await m[process.argv[2]](process.argv[3], ...(process.argv[4] ? JSON.parse(process.argv[4]) : []));
    process.stdout.write(JSON.stringify(r));
  ' "$READ" "$2" "$1" "${3:-}" 2>&1
}

# jget <json> <js expression on x>: prints the value of the expression.
jget() { node -e 'const x = JSON.parse(process.argv[1]); const v = eval(process.argv[2]); process.stdout.write(typeof v === "string" ? v : JSON.stringify(v));' "$1" "$2"; }

echo ""
echo "=== REQ-001 AC-1: the status JSON matches the status script ==="
R="$(make_repo a 4 merged merged ready running pending)"
mkdir -p "$R/plan/.initiative-control/step-3" "$R/plan/.initiative-control/step-4" "$R/plan/.initiative-worktrees/step-4/plan/current"
printf '77\n' > "$R/plan/.initiative-control/step-3/ready"
printf '1\n' > "$R/plan/.initiative-control/step-4/running"
printf '10:00 P2 Implement: Blocked: needs a decision\n' > "$R/plan/.initiative-worktrees/step-4/plan/current/build-log.md"
printf '%s\n' "$$" > "$R/plan/.initiative-runner.lock"
CLI="$(node "$STATUS" --root "$R" 2>&1)"
JSON="$(call "$R" readStatus)"
assert_contains "I-C Run: status: driver running" "$CLI" "AC-1: the script reports a running driver"
assert_equals "running" "$(jget "$JSON" 'x.driver.state')" "AC-1: driver state matches"
assert_equals "2" "$(jget "$JSON" 'x.counts.merged')" "AC-1: merged count matches"
assert_equals "1" "$(jget "$JSON" 'x.counts.ready')" "AC-1: ready count matches"
assert_equals "1" "$(jget "$JSON" 'x.counts.running')" "AC-1: running count matches"
assert_equals "1" "$(jget "$JSON" 'x.counts.pending')" "AC-1: pending count matches"
assert_equals "5" "$(jget "$JSON" 'x.counts.total')" "AC-1: total matches"
assert_contains "merged 2, ready 1, running 1, pending 1 of 5" "$CLI" "AC-1: the script counts line"
assert_equals "77" "$(jget "$JSON" 'x.ready[0].pr')" "AC-1: ready PR matches"
assert_equals "[4]" "$(jget "$JSON" 'x.running')" "AC-1: running step matches"
assert_contains "needs a decision" "$(jget "$JSON" 'x.stops[0].text')" "AC-1: the stop line matches"
assert_contains "stop step 4:" "$CLI" "AC-1: the script prints the same stop"

echo ""
echo "=== REQ-001 AC-2: no initiative returns a null initiative ==="
E="$WORK/empty"; mkdir -p "$E"
JSON="$(call "$E" readStatus)"
assert_equals "null" "$(jget "$JSON" 'x.initiative')" "AC-2: initiative is null"
assert_equals "null" "$(jget "$JSON" 'x.run')" "AC-2: no run is active"

echo ""
echo "=== REQ-001 AC-3: a symlinked plan path returns an error ==="
S="$(make_repo s 1 pending)"
rm -rf "$S/plan/.initiative-control"; mkdir "$WORK/elsewhere"; ln -s "$WORK/elsewhere" "$S/plan/.initiative-control"
JSON="$(call "$S" readStatus)"
assert_contains "symlinked plan path" "$(jget "$JSON" 'x.error')" "AC-3: the error names the refusal"
assert_equals "undefined" "$(jget "$JSON" 'typeof x.counts')" "AC-3: no other data"

echo ""
echo "=== REQ-002 AC-1: step detail and events ==="
D="$(make_repo d 2 merged running)"
mkdir -p "$D/plan/.initiative-worktrees/step-2/plan/current"
cat > "$D/plan/.initiative-worktrees/step-2/plan/current/execution-plan.md" <<'EOF'
## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | a | 1 | none | none |
| U2 | none | b | 1 | none | none |
| U3 | U1 | c | 2 | x | none |
EOF
cat > "$D/plan/.initiative-worktrees/step-2/plan/current/build-log.md" <<'EOF'
### P1: Plan
- Complete: P1 (2026-11-30T01:00:00Z)
### P2: Implement
- Done: U1 first (code, inline, none, 2026-11-30T01:10:00Z)
- Done: U2 second (code, inline, none, 2026-11-30T01:11:00Z)
- Blocked: needs input
EOF
JSON="$(call "$D" readStep "[2]")"
assert_equals "P2" "$(jget "$JSON" 'x.phase')" "AC-1: phase is P2"
assert_equals "2" "$(jget "$JSON" 'x.units.done')" "AC-1: two units done"
assert_equals "3" "$(jget "$JSON" 'x.units.planned')" "AC-1: three units planned"
JSON="$(call "$D" readEvents)"
assert_contains "Complete: P1" "$(jget "$JSON" 'x.map(e => e.text).join("|")')" "AC-1: the Complete line is an event"
assert_contains "Blocked: needs input" "$(jget "$JSON" 'x.map(e => e.text).join("|")')" "AC-1: the Blocked line is an event"

echo ""
echo "=== REQ-002 AC-2: the log tail marks tool calls and redacts tokens ==="
L="$(make_repo l 1 running)"
TOKEN="ghp_$(printf 'a%.0s' $(seq 1 36))"
{
  printf '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Bash","input":{"command":"echo hi"}}]}}\n'
  printf '{"type":"assistant","message":{"content":[{"type":"text","text":"token %s here"}]}}\n' "$TOKEN"
  printf '{"type":"system","subtype":"hook_response","hook_name":"gate-write","exit_code":2,"output":"blocked"}\n'
  printf 'not json\n'
} > "$L/plan/.initiative-logs/step-1.log"
JSON="$(call "$L" readLog "[1]")"
assert_contains "tool" "$(jget "$JSON" 'x.lines[0].kind')" "AC-2: the tool call line carries a tool mark"
assert_contains "Bash" "$(jget "$JSON" 'x.lines[0].text')" "AC-2: the tool name shows"
assert_contains "[redacted]" "$(jget "$JSON" 'x.lines[1].text')" "AC-2: the token is redacted"
assert_not_contains "$TOKEN" "$JSON" "AC-2: the token appears nowhere in the output"
assert_equals "hook" "$(jget "$JSON" 'x.lines[2].kind')" "AC-2: the hook block is marked"

echo ""
echo "=== REQ-002 AC-3: an empty queue lists nothing ==="
Q="$(make_repo q 1 pending)"
JSON="$(call "$Q" readQueue)"
assert_equals "[]" "$(jget "$JSON" 'x.items')" "AC-3: the empty queue is an empty list"
mkdir -p "$Q/plan/.initiative-queue/note-1"
printf '**Step:** 5\n**Destination:** plan/x/note.md\n\nbody\n' > "$Q/plan/.initiative-queue/note-1/item.md"
JSON="$(call "$Q" readQueue)"
assert_equals "note-1" "$(jget "$JSON" 'x.items[0].name')" "AC-3: an item lists by name"
assert_equals "5" "$(jget "$JSON" 'x.items[0].step')" "AC-3: an item lists its step"

echo ""
echo "=== REQ-002 AC-3: the PR poll runs once a minute ==="
BIN="$WORK/bin"; mkdir -p "$BIN"
printf '#!/bin/sh\necho x >> "%s/gh.calls"\necho "[]"\n' "$WORK" > "$BIN/gh"; chmod +x "$BIN/gh"
OUT="$(PATH="$BIN:$PATH" node --input-type=module -e '
  const m = await import(process.argv[1]);
  const p = m.createPrPoller(process.argv[2], { minGapMs: 60000, now: () => 1000 });
  await p.get(); await p.get(); await p.get();
  process.stdout.write(String(p.calls));
' "$READ" "$Q" 2>&1)"
assert_equals "1" "$OUT" "AC-3: three reads trigger one gh call"
assert_equals "1" "$(wc -l < "$WORK/gh.calls" | tr -d ' ')" "AC-3: the fake gh ran once"

print_summary
