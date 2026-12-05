#!/usr/bin/env bash
# Tests for feature 0000643 REQ-003: eval-compare.mjs prints two result sets side by side.
# AC-1: two skill commits side by side. AC-2: two models with cost. AC-3: a missing side or file.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SCRIPT="${EVAL_COMPARE:-$SCRIPT_DIR/../scripts/eval-compare.mjs}"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

# Fixture folders. Run 1 and run 2 share a model and differ in skill commit.
mkdir -p "$TMP_ROOT/run1" "$TMP_ROOT/run2" "$TMP_ROOT/run3" "$TMP_ROOT/bad-json" "$TMP_ROOT/no-briefs" "$TMP_ROOT/empty"
cat > "$TMP_ROOT/run1/results.json" <<'JSON'
{"skill":"ravintio-orchestrator","skillCommit":"aaaaaaa1111111111111111111111111111111111","model":"default","ref":"HEAD","briefs":[
{"name":"02-extra","score":60,"note":"2 breaches","criteria":null,"toolCalls":null,"tokens":null,"costUsd":null},
{"name":"01-slugify","score":100,"note":"ok","criteria":{"met":3,"total":3},"toolCalls":12,"tokens":4000,"costUsd":0.42}]}
JSON
cat > "$TMP_ROOT/run2/results.json" <<'JSON'
{"skill":"ravintio-orchestrator","skillCommit":"bbbbbbb2222222222222222222222222222222222","model":"default","ref":"HEAD","briefs":[
{"name":"01-slugify","score":80,"note":"1 breach","criteria":{"met":2,"total":3},"toolCalls":15,"tokens":5200,"costUsd":0.55}]}
JSON
cat > "$TMP_ROOT/run3/results.json" <<'JSON'
{"skill":"ravintio-orchestrator","skillCommit":"ccccccc3333333333333333333333333333333333","model":"haiku","ref":"HEAD","briefs":[
{"name":"01-slugify","score":90,"note":"ok","criteria":{"met":3,"total":3},"toolCalls":9,"tokens":3100,"costUsd":0.07}]}
JSON
echo '{not json' > "$TMP_ROOT/bad-json/results.json"
echo '{"skill":"x","briefs":"none"}' > "$TMP_ROOT/no-briefs/results.json"

run() {
  node "$SCRIPT" "$@" > "$TMP_ROOT/stdout" 2> "$TMP_ROOT/stderr"
  echo $? > "$TMP_ROOT/code"
}
lines() { wc -l < "$1" | tr -d ' '; }

# AC-1: two skill commits side by side.
run "$TMP_ROOT/run1" "$TMP_ROOT/run2"
OUT="$(cat "$TMP_ROOT/stdout")"
assert_equals "0" "$(cat "$TMP_ROOT/code")" "AC-1: exit 0"
assert_equals "A: skill ravintio-orchestrator, commit aaaaaaa, model default" "$(sed -n 1p "$TMP_ROOT/stdout")" "AC-1: heading line for A"
assert_equals "B: skill ravintio-orchestrator, commit bbbbbbb, model default" "$(sed -n 2p "$TMP_ROOT/stdout")" "AC-1: heading line for B"
assert_equals "" "$(sed -n 3p "$TMP_ROOT/stdout")" "AC-1: a blank line follows the headings"
assert_equals "| Brief | Item | A | B |" "$(sed -n 4p "$TMP_ROOT/stdout")" "AC-1: table header"
assert_contains "| 01-slugify | workflow | 100 | 80 |" "$OUT" "AC-1: workflow row holds both scores"
assert_contains "| 01-slugify | criteria | 3/3 | 2/3 |" "$OUT" "AC-1: criteria row holds both values"
assert_contains "| 01-slugify | tool_calls | 12 | 15 |" "$OUT" "AC-1: tool_calls row holds both values"
assert_contains "| 01-slugify | tokens | 4000 | 5200 |" "$OUT" "AC-1: tokens row holds both values"
assert_contains "| 01-slugify | cost_usd | 0.42 | 0.55 |" "$OUT" "AC-1: cost_usd row holds both values"
assert_equals "" "$(cat "$TMP_ROOT/stderr")" "AC-1: nothing on stderr"

# The rows for one brief come in a fixed order, and briefs sort by name.
ROWS="$(grep '^| 01-slugify |' "$TMP_ROOT/stdout" | cut -d'|' -f3 | tr -d ' ' | tr '\n' ',')"
assert_equals "workflow,criteria,tool_calls,tokens,cost_usd," "$ROWS" "AC-1: five rows in the fixed order"
FIRST_BRIEF="$(grep -n '^| 0[12]-' "$TMP_ROOT/stdout" | head -1 | cut -d'|' -f2 | tr -d ' ')"
assert_equals "01-slugify" "$FIRST_BRIEF" "AC-1: briefs sort by name"

# AC-2: two models with cost.
run "$TMP_ROOT/run1" "$TMP_ROOT/run3"
OUT="$(cat "$TMP_ROOT/stdout")"
assert_contains "B: skill ravintio-orchestrator, commit ccccccc, model haiku" "$OUT" "AC-2: heading shows the second model"
assert_contains "| 01-slugify | cost_usd | 0.42 | 0.07 |" "$OUT" "AC-2: cost_usd row holds both costs"

# AC-3: a brief that only A holds shows missing under B, and a null prints none.
run "$TMP_ROOT/run1" "$TMP_ROOT/run2"
OUT="$(cat "$TMP_ROOT/stdout")"
assert_contains "| 02-extra | workflow | 60 | missing |" "$OUT" "AC-3: a brief only A holds shows missing under B"
assert_contains "| 02-extra | cost_usd | none | missing |" "$OUT" "AC-3: a null cost prints none"
assert_contains "| 02-extra | criteria | none | missing |" "$OUT" "AC-3: a null criteria prints none"
run "$TMP_ROOT/run2" "$TMP_ROOT/run1"
assert_contains "| 02-extra | tokens | missing | none |" "$(cat "$TMP_ROOT/stdout")" "AC-3: a brief only B holds shows missing under A"

# AC-3: an unreadable results.json exits 2 with one stderr line and no stdout.
check_refusal() {
  local label="$1"
  shift
  run "$@"
  assert_equals "2" "$(cat "$TMP_ROOT/code")" "AC-3: $label exits 2"
  assert_equals "1" "$(lines "$TMP_ROOT/stderr")" "AC-3: $label prints one stderr line"
  assert_contains "eval-compare: " "$(cat "$TMP_ROOT/stderr")" "AC-3: $label names the command"
  assert_equals "0" "$(lines "$TMP_ROOT/stdout")" "AC-3: $label prints nothing on stdout"
}
check_refusal "a folder with no results.json" "$TMP_ROOT/run1" "$TMP_ROOT/empty"
check_refusal "invalid JSON" "$TMP_ROOT/bad-json" "$TMP_ROOT/run1"
check_refusal "no briefs array" "$TMP_ROOT/run1" "$TMP_ROOT/no-briefs"
check_refusal "a folder that does not exist" "$TMP_ROOT/run1" "$TMP_ROOT/absent"
check_refusal "no arguments"
check_refusal "one argument" "$TMP_ROOT/run1"
check_refusal "three arguments" "$TMP_ROOT/run1" "$TMP_ROOT/run2" "$TMP_ROOT/run3"

# The command reads no environment variable.
SOURCE="$(cat "$SCRIPT")"
assert_not_contains "process.env" "$SOURCE" "the command never reads environment variables"

print_summary
