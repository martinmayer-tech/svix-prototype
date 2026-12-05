#!/usr/bin/env bash
# Tests for feature 0000643 REQ-002: eval-run.mjs takes skill, model, ref, and Langfuse options and writes results.json.
# AC-1: options reach the clone, the command, and the results file. AC-2: usage and criteria reach the results file.
# AC-3: a missing key stops the run before any model call.
# Also covers a failed ref, a failing report, no key in any output, and a default run that never loads the module.
# S-012: --langfuse refuses an unset or remote http:// LANGFUSE_BASE_URL. S-014: --ref must name a commit.
# S-015: the runner skips a symlinked brief and a brief with an empty name.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SCRIPT="${EVAL_RUN:-$SCRIPT_DIR/../scripts/eval-run.mjs}"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.test
export GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.test
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
unset CI GITHUB_ACTIONS LANGFUSE_PUBLIC_KEY LANGFUSE_SECRET_KEY LANGFUSE_BASE_URL

# A repo with three commits. C1 adds the skill file for skill s. C2 carries the tag r. C3 is HEAD.
REPO="$TMP_ROOT/repo"
git init -q -b main "$REPO"
mkdir -p "$REPO/ravintio-zero/skills/s"
echo one > "$REPO/ravintio-zero/skills/s/SKILL.md"
echo seed > "$REPO/seed.txt"
git -C "$REPO" add ravintio-zero/skills/s/SKILL.md seed.txt
git -C "$REPO" commit -q -m c1
C1="$(git -C "$REPO" rev-parse HEAD)"
echo two > "$REPO/seed.txt"
git -C "$REPO" add seed.txt
git -C "$REPO" commit -q -m c2
git -C "$REPO" tag r
C2="$(git -C "$REPO" rev-parse HEAD)"
echo three > "$REPO/seed.txt"
git -C "$REPO" add seed.txt
git -C "$REPO" commit -q -m c3
C3="$(git -C "$REPO" rev-parse HEAD)"

BRIEFS="$TMP_ROOT/briefs"
mkdir -p "$BRIEFS"
for n in 1 2; do
  printf '# Brief %s\n\nMARKER-%s\n' "$n" "$n" > "$BRIEFS/0$n-brief.md"
done

# Stub claude. It logs its arguments as a JSON array and the commit it runs in, then prints result JSON.
# STUB_PLAIN makes it print text that is not JSON. STUB_NOREPORT skips the verification report.
STUB="$TMP_ROOT/claude-stub"
cat > "$STUB" <<'STUB'
#!/usr/bin/env bash
echo "call" >> "$STUB_LOG"
node -e 'console.log(JSON.stringify(process.argv.slice(1)))' -- "$@" >> "$STUB_ARGS"
git rev-parse HEAD >> "$STUB_HEADS"
dir="plan/_archive/run-$$"
mkdir -p "$dir"
printf '# Build Log\n\n### P0: Discovery\n\n' > "$dir/build-log.md"
if [ -z "${STUB_NOREPORT:-}" ]; then
  cat > "$dir/verification-report.md" <<'REPORT'
# Verification report

| Item | Note |
|------|------|
| a | b |

| Criterion | Outcome |
|-----------|---------|
| AC-1 | verified |
| AC-2 | verified |
| AC-3 | failed |
| AC-4 |  verified  |
REPORT
fi
if [ -n "${STUB_PLAIN:-}" ]; then
  echo "plain text, not json"
else
  echo '{"type":"result","total_cost_usd":0.42,"num_turns":7,"usage":{"input_tokens":100,"output_tokens":50,"cache_creation_input_tokens":20,"cache_read_input_tokens":30}}'
fi
exit 0
STUB
chmod +x "$STUB"

# A fake Langfuse module. It records each call in the file named by FAKE_LOG and writes FAKE_LOADED on import.
FAKE="$TMP_ROOT/fake-langfuse.mjs"
cat > "$FAKE" <<'FAKE'
import { appendFileSync, writeFileSync } from 'node:fs';

if (process.env.FAKE_LOADED) writeFileSync(process.env.FAKE_LOADED, 'loaded');
const log = (name, arg) => appendFileSync(process.env.FAKE_LOG, JSON.stringify([name, arg]) + '\n');

export function createClient(options) {
  log('constructor', Object.keys(options));
  let count = 0;
  return {
    async createDataset(name) {
      log('createDataset', name);
      if (process.env.FAKE_FAIL) {
        throw new Error('upload failed for ' + options.publicKey + ' and ' + options.secretKey);
      }
    },
    async createDatasetItem(arg) { log('createDatasetItem', arg); return { id: arg.id, datasetId: 'ds-1', input: arg.input }; },
    async recordItem(arg) { count += 1; log('recordItem', arg); return { traceId: 'trace-' + count }; },
    async flushTraces() { log('flushTraces', null); },
    async createScores(list) { log('createScores', list); return { message: 'Accepted' }; },
    async shutdown() { log('shutdown', null); },
  };
}
FAKE

BASE="http://localhost:37300"
PK="pk-lf-""0123abcd-4567"
SK="sk-lf-""89ef0123-abcd"

reset_logs() {
  : > "$TMP_ROOT/log"
  : > "$TMP_ROOT/args"
  : > "$TMP_ROOT/heads"
  : > "$TMP_ROOT/fakelog"
  rm -f "$TMP_ROOT/loaded"
}

run() {
  reset_logs
  STUB_LOG="$TMP_ROOT/log" STUB_ARGS="$TMP_ROOT/args" STUB_HEADS="$TMP_ROOT/heads" \
    FAKE_LOG="$TMP_ROOT/fakelog" FAKE_LOADED="$TMP_ROOT/loaded" \
    node "$SCRIPT" --repo "$REPO" --briefs "$BRIEFS" --out "$TMP_ROOT/out-$1" --claude "$STUB" "${@:2}" > "$TMP_ROOT/stdout" 2> "$TMP_ROOT/stderr"
  echo $? > "$TMP_ROOT/code"
}
calls() { wc -l < "$TMP_ROOT/log" | tr -d ' '; }
# Evaluate a JavaScript expression over the parsed results.json of one run. The expression sees r.
results() {
  node -e "const r=JSON.parse(require('fs').readFileSync('$TMP_ROOT/out-$1/results.json','utf8'));console.log($2);" 2>/dev/null
}
# Evaluate a JavaScript expression over the stub argument arrays of the first call. The expression sees a.
stub_args() {
  head -n 1 "$TMP_ROOT/args" | node -e "let d='';process.stdin.on('data',x=>d+=x);process.stdin.on('end',()=>{const a=JSON.parse(d);console.log($1);});" 2>/dev/null
}
# Evaluate a JavaScript expression over the fake client calls. The expression sees c.
fake_calls() {
  node -e "const c=require('fs').readFileSync('$TMP_ROOT/fakelog','utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l));console.log($1);" 2>/dev/null
}

# AC-1: options reach the clone, the command, and the results file.
run a --yes --skill s --model m --ref r --claude-args "--extra"
assert_equals "0" "$(cat "$TMP_ROOT/code")" "AC-1: exit 0"
assert_equals "true" "$(stub_args "a.includes('--model')&&a[a.indexOf('--model')+1]==='m'")" "AC-1: the stub gets --model m"
assert_equals "true" "$(stub_args "a[a.indexOf('--output-format')+1]==='json'")" "AC-1: the stub gets --output-format json"
assert_equals "true" "$(stub_args "a[0]==='-p'&&a.indexOf('--output-format')===2&&a.indexOf('--extra')>a.indexOf('--output-format')")" "AC-1: the format flag follows the prompt and precedes the user arguments"
assert_equals "$C2" "$(head -n 1 "$TMP_ROOT/heads")" "AC-1: the clone runs at the commit of r"
assert_equals "s" "$(results a "r.skill")" "AC-1: results.json holds the skill"
assert_equals "m" "$(results a "r.model")" "AC-1: results.json holds the model"
assert_equals "r" "$(results a "r.ref")" "AC-1: results.json holds the ref"
assert_equals "$C1" "$(results a "r.skillCommit")" "AC-1: the skill commit is the last commit that touched the skill folder"
assert_equals "2" "$(results a "r.briefs.length")" "AC-1: results.json holds one object per brief"
assert_equals "01-brief" "$(results a "r.briefs[0].name")" "AC-1: the brief object holds the name"
assert_equals "100" "$(results a "r.briefs[0].score")" "AC-1: the brief object holds the score"
assert_equals "ok" "$(results a "r.briefs[0].note")" "AC-1: the brief object holds the note"
assert_contains "| 01-brief | 100 |" "$(cat "$TMP_ROOT/stdout")" "AC-1: the table still prints"

# Defaults: skill, model label, ref, and no --model argument.
run b --yes
assert_equals "ravintio-orchestrator" "$(results b "r.skill")" "defaults: the skill is ravintio-orchestrator"
assert_equals "default" "$(results b "r.model")" "defaults: the model label is default"
assert_equals "HEAD" "$(results b "r.ref")" "defaults: the ref is HEAD"
assert_equals "false" "$(stub_args "a.includes('--model')")" "defaults: no --model argument without --model"
assert_equals "true" "$(stub_args "a.includes('--output-format')")" "defaults: --output-format json still goes in"
assert_equals "$C3" "$(head -n 1 "$TMP_ROOT/heads")" "defaults: the clone runs at HEAD"
assert_equals "$C3" "$(results b "r.skillCommit")" "defaults: a skill with no commit falls back to HEAD of the clone"

# A ref that does not exist scores every brief 0.
run c --yes --ref no-such-ref
assert_equals "0" "$(cat "$TMP_ROOT/code")" "ref: a missing ref still exits 0"
assert_equals "0" "$(calls)" "ref: a missing ref makes no claude call"
assert_contains "| 01-brief | 0 | ref not found |" "$(cat "$TMP_ROOT/stdout")" "ref: the note reads ref not found"
assert_equals "null" "$(results c "r.briefs[0].costUsd")" "ref: a failed brief holds null cost"
assert_equals "null" "$(results c "r.briefs[0].criteria")" "ref: a failed brief holds null criteria"

# S-014: a --ref that is a file path is not a commit.
run u --yes --ref seed.txt
assert_equals "0" "$(cat "$TMP_ROOT/code")" "S-014: a file path as ref still exits 0"
assert_equals "0" "$(calls)" "S-014: a file path as ref makes no claude call"
assert_contains "| 01-brief | 0 | ref not found |" "$(cat "$TMP_ROOT/stdout")" "S-014: a file path as ref reads ref not found"
run v --yes --ref "$C2"
assert_equals "$C2" "$(head -n 1 "$TMP_ROOT/heads")" "S-014: a full commit hash still works as ref"
assert_equals "$C2" "$(git -C "$TMP_ROOT/out-v/01-brief/repo" rev-parse HEAD)" "S-014: the clone sits on the resolved commit"
assert_equals "" "$(git -C "$TMP_ROOT/out-v/01-brief/repo" symbolic-ref -q HEAD || true)" "S-014: the clone holds a detached HEAD"

# S-015: a symlinked brief and a brief with an empty name are skipped.
LINKED="$TMP_ROOT/briefs-linked"
mkdir -p "$LINKED" "$TMP_ROOT/outside"
printf 'OUTSIDE-SECRET\n' > "$TMP_ROOT/outside/secret.txt"
ln -s "$TMP_ROOT/outside/secret.txt" "$LINKED/03-link.md"
printf 'EMPTY-NAME\n' > "$LINKED/.md"
printf 'DOT-NAME\n' > "$LINKED/...md"
printf '# Brief 4\n\nMARKER-4\n' > "$LINKED/04-real.md"
run w --yes --briefs "$LINKED"
assert_equals "0" "$(cat "$TMP_ROOT/code")" "S-015: a folder with one valid brief exits 0"
assert_equals "1" "$(calls)" "S-015: only the valid brief runs"
assert_equals "1" "$(results w "r.briefs.length")" "S-015: results.json holds only the valid brief"
assert_equals "04-real" "$(results w "r.briefs[0].name")" "S-015: the valid brief keeps its name"
assert_contains "skipped 3" "$(cat "$TMP_ROOT/stderr")" "S-015: one stderr line reports the skipped briefs, a dot name included"
assert_equals "no" "$([ -e "$TMP_ROOT/out-w/03-link" ] && echo yes || echo no)" "S-015: the symlinked brief gets no clone folder"
assert_equals "no" "$([ -e "$TMP_ROOT/out-w/repo" ] && echo yes || echo no)" "S-015: the empty name does not collapse into the output folder"
ONLY_SKIPPED="$TMP_ROOT/briefs-skipped"
mkdir -p "$ONLY_SKIPPED"
ln -s "$TMP_ROOT/outside/secret.txt" "$ONLY_SKIPPED/01-link.md"
printf 'EMPTY-NAME\n' > "$ONLY_SKIPPED/.md"
run x --yes --briefs "$ONLY_SKIPPED"
assert_equals "2" "$(cat "$TMP_ROOT/code")" "S-015: a folder where every brief is skipped exits 2"
assert_equals "0" "$(calls)" "S-015: a folder where every brief is skipped makes no claude call"
assert_equals "1" "$(wc -l < "$TMP_ROOT/stderr" | tr -d ' ')" "S-015: the refusal is one message"
assert_contains "skipped" "$(cat "$TMP_ROOT/stderr")" "S-015: the refusal says the briefs were skipped"

# AC-2: usage and criteria reach the results file.
run d --yes
assert_equals "0.42" "$(results d "r.briefs[0].costUsd")" "AC-2: costUsd comes from total_cost_usd"
assert_equals "7" "$(results d "r.briefs[0].toolCalls")" "AC-2: toolCalls comes from num_turns"
assert_equals "200" "$(results d "r.briefs[0].tokens")" "AC-2: tokens sums the four usage counts"
assert_equals '{"met":3,"total":4}' "$(results d "JSON.stringify(r.briefs[0].criteria)")" "AC-2: criteria counts verified rows over the Outcome table rows"
STUB_PLAIN=1 run e --yes
assert_equals "null" "$(results e "r.briefs[0].costUsd")" "AC-2: output that is not JSON gives null cost"
assert_equals "null" "$(results e "r.briefs[0].toolCalls")" "AC-2: output that is not JSON gives null tool calls"
assert_equals "null" "$(results e "r.briefs[0].tokens")" "AC-2: output that is not JSON gives null tokens"
assert_equals '{"met":3,"total":4}' "$(results e "JSON.stringify(r.briefs[0].criteria)")" "AC-2: criteria do not depend on the JSON output"
STUB_NOREPORT=1 run f --yes
assert_equals "null" "$(results f "r.briefs[0].criteria")" "AC-2: no verification report gives null criteria"
assert_equals "100" "$(results f "r.briefs[0].score")" "AC-2: no verification report leaves the score alone"

# AC-3: a missing key stops the run before any model call.
LANGFUSE_PUBLIC_KEY="$PK" run g --yes --langfuse --langfuse-module "$FAKE"
assert_equals "2" "$(cat "$TMP_ROOT/code")" "AC-3: a missing secret key exits 2"
assert_equals "0" "$(calls)" "AC-3: the stub makes no call"
assert_contains "LANGFUSE_SECRET_KEY" "$(cat "$TMP_ROOT/stderr")" "AC-3: the message names LANGFUSE_SECRET_KEY"
assert_not_contains "$PK" "$(cat "$TMP_ROOT/stderr")" "AC-3: the message holds no key value"
assert_equals "no" "$([ -e "$TMP_ROOT/out-g/results.json" ] && echo yes || echo no)" "AC-3: no results.json is written"
run h --yes --langfuse --langfuse-module "$FAKE"
assert_equals "2" "$(cat "$TMP_ROOT/code")" "AC-3: no keys exits 2"
assert_contains "LANGFUSE_PUBLIC_KEY" "$(cat "$TMP_ROOT/stderr")" "AC-3: the message also names LANGFUSE_PUBLIC_KEY"
LANGFUSE_BASE_URL="$BASE" LANGFUSE_PUBLIC_KEY="$PK" LANGFUSE_SECRET_KEY="$SK" run i --yes --langfuse --langfuse-module "$TMP_ROOT/absent.mjs"
assert_equals "2" "$(cat "$TMP_ROOT/code")" "AC-3: a module that does not load exits 2"
assert_equals "0" "$(calls)" "AC-3: a module that does not load makes no claude call"
assert_contains "npm ci" "$(cat "$TMP_ROOT/stderr")" "AC-3: the message gives the install step"
assert_not_contains "$SK" "$(cat "$TMP_ROOT/stderr")" "AC-3: the load message holds no key value"
LANGFUSE_BASE_URL="$BASE" LANGFUSE_PUBLIC_KEY="$PK" LANGFUSE_SECRET_KEY="$SK" CI=true run j --yes --langfuse --langfuse-module "$FAKE"
assert_equals "2" "$(cat "$TMP_ROOT/code")" "AC-3: CI still refuses first"
assert_equals "no" "$([ -s "$TMP_ROOT/fakelog" ] && echo yes || echo no)" "AC-3: CI refusal loads no client"

# S-012: the base URL must be set, and a remote http:// URL is refused. The check runs before any model call.
KEYS_OK() { LANGFUSE_PUBLIC_KEY="$PK" LANGFUSE_SECRET_KEY="$SK" "$@"; }
KEYS_OK run n --yes --langfuse --langfuse-module "$FAKE"
assert_equals "2" "$(cat "$TMP_ROOT/code")" "S-012: an unset LANGFUSE_BASE_URL exits 2"
assert_equals "0" "$(calls)" "S-012: an unset LANGFUSE_BASE_URL makes no claude call"
assert_contains "LANGFUSE_BASE_URL" "$(cat "$TMP_ROOT/stderr")" "S-012: the message names LANGFUSE_BASE_URL"
assert_contains "Langfuse Cloud" "$(cat "$TMP_ROOT/stderr")" "S-012: the message names Langfuse Cloud"
assert_not_contains "$SK" "$(cat "$TMP_ROOT/stderr")" "S-012: the message holds no key value"
assert_equals "no" "$([ -e "$TMP_ROOT/out-n/results.json" ] && echo yes || echo no)" "S-012: no results.json is written"
assert_equals "no" "$([ -e "$TMP_ROOT/loaded" ] && echo yes || echo no)" "S-012: the module never loads"
LANGFUSE_BASE_URL="" KEYS_OK run o --yes --langfuse --langfuse-module "$FAKE"
assert_equals "2" "$(cat "$TMP_ROOT/code")" "S-012: an empty LANGFUSE_BASE_URL exits 2"
assert_equals "0" "$(calls)" "S-012: an empty LANGFUSE_BASE_URL makes no claude call"
LANGFUSE_BASE_URL="http://langfuse.example.test:3000" KEYS_OK run p --yes --langfuse --langfuse-module "$FAKE"
assert_equals "2" "$(cat "$TMP_ROOT/code")" "S-012: a remote http:// URL exits 2"
assert_equals "0" "$(calls)" "S-012: a remote http:// URL makes no claude call"
assert_contains "LANGFUSE_BASE_URL" "$(cat "$TMP_ROOT/stderr")" "S-012: the remote http:// message names the variable"
assert_contains "http://" "$(cat "$TMP_ROOT/stderr")" "S-012: the remote http:// message names the scheme"
assert_not_contains "langfuse.example.test" "$(cat "$TMP_ROOT/stderr")" "S-012: the message does not echo the URL"
LANGFUSE_BASE_URL="http://localhost@langfuse.example.test:3000" KEYS_OK run q --yes --langfuse --langfuse-module "$FAKE"
assert_equals "2" "$(cat "$TMP_ROOT/code")" "S-012: a user name of localhost does not pass"
LANGFUSE_BASE_URL="http://127.0.0.1:3000" KEYS_OK run r --yes --langfuse --langfuse-module "$FAKE"
assert_equals "0" "$(cat "$TMP_ROOT/code")" "S-012: http://127.0.0.1 runs"
LANGFUSE_BASE_URL="http://[::1]:3000" KEYS_OK run s --yes --langfuse --langfuse-module "$FAKE"
assert_equals "0" "$(cat "$TMP_ROOT/code")" "S-012: http://[::1] runs"
LANGFUSE_BASE_URL="https://langfuse.example.test" KEYS_OK run t --yes --langfuse --langfuse-module "$FAKE"
assert_equals "0" "$(cat "$TMP_ROOT/code")" "S-012: a remote https:// URL runs"

# A run with --langfuse reports one trace per brief and leaks no key.
LANGFUSE_BASE_URL="$BASE" LANGFUSE_PUBLIC_KEY="$PK" LANGFUSE_SECRET_KEY="$SK" run k --yes --langfuse --langfuse-module "$FAKE" --skill s --model m
assert_equals "0" "$(cat "$TMP_ROOT/code")" "report: exit 0"
assert_equals "2" "$(fake_calls "c.filter(x=>x[0]==='recordItem').length")" "report: one trace per brief"
assert_equals '["publicKey","secretKey","baseUrl"]' "$(fake_calls "JSON.stringify(c.find(x=>x[0]==='constructor')[1])")" "report: the client takes the keys from the environment"
assert_equals "true" "$(fake_calls "c.find(x=>x[0]==='recordItem')[1].tags.includes('skill:s')&&c.find(x=>x[0]==='recordItem')[1].tags.includes('commit:$C1')&&c.find(x=>x[0]==='recordItem')[1].tags.includes('model:m')")" "report: the trace holds the skill, commit, and model tags"
assert_equals "true" "$(fake_calls "c.find(x=>x[0]==='createScores')[1].some(s=>s.name==='cost_usd'&&s.value===0.42)")" "report: the cost reaches a score"
assert_equals "shutdown" "$(fake_calls "c[c.length-1][0]")" "report: the last call stops the client"
assert_equals "results.json" "$(ls "$TMP_ROOT/out-k" | grep '^results.json$')" "report: results.json exists before the report"
LEAK="$(cat "$TMP_ROOT/stdout" "$TMP_ROOT/stderr" "$TMP_ROOT/out-k/results.json" "$TMP_ROOT/out-k/results.md" "$TMP_ROOT/out-k/01-brief/claude-output.txt")"
assert_not_contains "$PK" "$LEAK" "no key: the public key appears in no output"
assert_not_contains "$SK" "$LEAK" "no key: the secret key appears in no output"

# A failing client prints one redacted line and exits 1.
FAKE_FAIL=1 LANGFUSE_BASE_URL="$BASE" LANGFUSE_PUBLIC_KEY="$PK" LANGFUSE_SECRET_KEY="$SK" run l --yes --langfuse --langfuse-module "$FAKE"
assert_equals "1" "$(cat "$TMP_ROOT/code")" "failing report: the exit code is 1"
assert_equals "1" "$(wc -l < "$TMP_ROOT/stderr" | tr -d ' ')" "failing report: one stderr line"
assert_equals "eval-run: Langfuse report failed: upload failed for [redacted] and [redacted]" "$(cat "$TMP_ROOT/stderr")" "failing report: the line holds [redacted] for each key"
LEAK="$(cat "$TMP_ROOT/stdout" "$TMP_ROOT/stderr" "$TMP_ROOT/out-l/results.json")"
assert_not_contains "$PK" "$LEAK" "failing report: no public key in any output"
assert_not_contains "$SK" "$LEAK" "failing report: no secret key in any output"
assert_contains "| 01-brief | 100 |" "$(cat "$TMP_ROOT/stdout")" "failing report: the table still prints"

# The default run never loads the module.
run m --yes --langfuse-module "$FAKE"
assert_equals "0" "$(cat "$TMP_ROOT/code")" "default: exit 0 without --langfuse"
assert_equals "no" "$([ -e "$TMP_ROOT/loaded" ] && echo yes || echo no)" "default: the module never loads without --langfuse"
assert_equals "no" "$([ -s "$TMP_ROOT/fakelog" ] && echo yes || echo no)" "default: the client gets no call without --langfuse"

print_summary
