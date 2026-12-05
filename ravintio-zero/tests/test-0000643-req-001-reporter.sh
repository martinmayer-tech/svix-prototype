#!/usr/bin/env bash
# Tests for feature 0000643 REQ-001: the Langfuse reporter sends one tagged trace per brief.
# AC-1: one tagged trace per brief. AC-2: one score per present rubric item. AC-3: an empty run.
# Also covers missingKeys, redact, baseUrlProblem, and loadClient with a fake module path.
# S-007: loadClient loads the packages from its own folder only.
# S-012: baseUrlProblem refuses an unset URL and a remote http:// URL.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

REPORTER="${EVAL_LANGFUSE:-$SCRIPT_DIR/../scripts/eval-langfuse/index.mjs}"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

# A fake client module. createClient keeps its options, and each client call goes to a list.
FAKE="$TMP_ROOT/fake-langfuse.mjs"
cat > "$FAKE" <<'FAKE'
export function createClient(options) {
  const calls = [];
  let count = 0;
  return {
    options,
    calls,
    async createDataset(name) { calls.push(['createDataset', name]); },
    async createDatasetItem(arg) { calls.push(['createDatasetItem', arg]); return { id: arg.id, datasetId: 'ds-1', input: arg.input }; },
    async recordItem(arg) { count += 1; calls.push(['recordItem', arg]); return { traceId: 'trace-' + count }; },
    async flushTraces() { calls.push(['flushTraces']); },
    async createScores(list) { calls.push(['createScores', list]); return { message: 'Accepted' }; },
    async shutdown() { calls.push(['shutdown']); },
  };
}
FAKE

# The driver prints one name=value line per fact. Each assertion reads one line.
DRIVER="$TMP_ROOT/driver.mjs"
cat > "$DRIVER" <<'DRIVER'
import { pathToFileURL } from 'node:url';

const [reporterPath, fakePath] = process.argv.slice(2);
const { missingKeys, redact, baseUrlProblem, loadClient, reportRun } = await import(pathToFileURL(reporterPath).href);
const out = (name, value) => console.log(`${name}=${JSON.stringify(value)}`);

out('missing_all', missingKeys({}));
out('missing_empty', missingKeys({ LANGFUSE_PUBLIC_KEY: '', LANGFUSE_SECRET_KEY: 'sk-x' }));
out('missing_none', missingKeys({ LANGFUSE_PUBLIC_KEY: 'pk-x', LANGFUSE_SECRET_KEY: 'sk-x' }));

const env = { LANGFUSE_PUBLIC_KEY: 'pk-abc', LANGFUSE_SECRET_KEY: 'sk-xyz', LANGFUSE_BASE_URL: 'http://localhost:3000' };
out('redact', redact('bad pk-abc and sk-xyz and pk-abc', env));
out('redact_empty', redact('plain text', { LANGFUSE_PUBLIC_KEY: '', LANGFUSE_SECRET_KEY: 'sk-xyz' }));

// baseUrlProblem returns a message that names the variable, or null when the URL is safe.
const problem = (value) => {
  const text = baseUrlProblem(value === undefined ? {} : { LANGFUSE_BASE_URL: value });
  return text === null ? null : { names: text.includes('LANGFUSE_BASE_URL'), cloud: text.includes('Langfuse Cloud'), http: text.includes('http://') };
};
out('base_unset', problem(undefined));
out('base_empty', problem(''));
out('base_remote_http', problem('http://langfuse.example.test:3000'));
out('base_remote_http_upper', problem('HTTP://langfuse.example.test'));
out('base_userinfo_trick', problem('http://localhost@evil.example.test:3000'));
out('base_prefix_trick', problem('http://localhost.evil.example.test'));
out('base_localhost', problem('http://localhost:37300'));
out('base_ipv4', problem('http://127.0.0.1:3000'));
out('base_ipv6', problem('http://[::1]:3000'));
out('base_https_remote', problem('https://langfuse.example.test'));
for (const [index, value] of ['http:evil.example.test', 'http:/evil.example.test', 'ht\ttp://evil.example.test', '\u0001http://evil.example.test', 'ftp://localhost', 'not a url'].entries()) {
  out('base_form_' + index, baseUrlProblem({ LANGFUSE_BASE_URL: value }) !== null);
}
const userinfo = baseUrlProblem({ LANGFUSE_BASE_URL: 'https://admin:hunter2@langfuse.example.test' });
out('base_credentials', [userinfo !== null, String(userinfo).includes('hunter2')]);

const client = await loadClient(env, fakePath);
out('options', client.options);
const slash = await loadClient({ ...env, LANGFUSE_BASE_URL: 'http://localhost:3000/' }, fakePath);
out('options_slash', slash.options.baseUrl);
out('redact_basic', redact('header Basic ' + Buffer.from('pk-abc:sk-xyz').toString('base64'), env));
out('legacy', baseUrlProblem({ LANGFUSE_BASEURL: 'http://localhost:3000' }) !== null);

let message = '';
try {
  await loadClient(env, fakePath + '.absent');
} catch (error) {
  message = error.message;
}
out('load_error', message);

const rows = [
  { name: '01-brief', score: 100, note: 'ok', criteria: { met: 3, total: 4 }, toolCalls: 12, tokens: 900, costUsd: 0.5 },
  { name: '02-brief', score: 80, note: 'two Blocked', criteria: null, toolCalls: null, tokens: null, costUsd: null },
  { name: '03-brief', score: 0, note: 'failed', criteria: { met: 0, total: 0 }, toolCalls: 3, tokens: 10, costUsd: null },
];
const run = { skill: 'ravintio-plan', skillCommit: 'abcdef1234567890', model: 'opus', rows };
const full = await loadClient(env, fakePath);
out('count', await reportRun(full, run));
out('calls', full.calls);

const empty = await loadClient(env, fakePath);
out('empty_count', await reportRun(empty, { ...run, rows: [] }));
out('empty_calls', empty.calls);
DRIVER

OUT="$(node "$DRIVER" "$REPORTER" "$FAKE" 2> "$TMP_ROOT/stderr")"
CODE=$?
field() { printf '%s\n' "$OUT" | sed -n "s/^$1=//p"; }
# Evaluate a JavaScript expression over the parsed calls list. The expression sees c.
query() {
  field "$1" | node -e "let d='';process.stdin.on('data',x=>d+=x);process.stdin.on('end',()=>{const c=JSON.parse(d);console.log($2);});" 2>/dev/null
}

assert_equals "0" "$CODE" "driver: imports the reporter and runs to the end"

# missingKeys
assert_equals '["LANGFUSE_PUBLIC_KEY","LANGFUSE_SECRET_KEY"]' "$(field missing_all)" "missingKeys: names both absent keys"
assert_equals '["LANGFUSE_PUBLIC_KEY"]' "$(field missing_empty)" "missingKeys: an empty value counts as absent"
assert_equals '[]' "$(field missing_none)" "missingKeys: base URL is optional"

# redact
assert_equals '"bad [redacted] and [redacted] and [redacted]"' "$(field redact)" "redact: replaces every key value"
assert_equals '"plain text"' "$(field redact_empty)" "redact: ignores an empty key"

# baseUrlProblem (S-012)
assert_equals '{"names":true,"cloud":true,"http":false}' "$(field base_unset)" "baseUrlProblem: an unset URL names the variable and Langfuse Cloud"
assert_equals '{"names":true,"cloud":true,"http":false}' "$(field base_empty)" "baseUrlProblem: an empty URL counts as unset"
assert_equals '{"names":true,"cloud":false,"http":true}' "$(field base_remote_http)" "baseUrlProblem: a remote http:// URL is a problem"
assert_equals '{"names":true,"cloud":false,"http":true}' "$(field base_remote_http_upper)" "baseUrlProblem: the scheme check ignores case"
assert_equals '{"names":true,"cloud":false,"http":true}' "$(field base_userinfo_trick)" "baseUrlProblem: a user name of localhost does not make the host local"
assert_equals '{"names":true,"cloud":false,"http":true}' "$(field base_prefix_trick)" "baseUrlProblem: a host that starts with localhost is not local"
assert_equals 'null' "$(field base_localhost)" "baseUrlProblem: http://localhost is allowed"
assert_equals 'null' "$(field base_ipv4)" "baseUrlProblem: http://127.0.0.1 is allowed"
assert_equals 'null' "$(field base_ipv6)" "baseUrlProblem: http://[::1] is allowed"
assert_equals 'null' "$(field base_https_remote)" "baseUrlProblem: a remote https:// URL is allowed"
for index in 0 1 2 3 4 5; do
  assert_equals 'true' "$(field base_form_$index)" "F-01: unsafe or unreadable URL form $index is a problem"
done
assert_equals '[true,false]' "$(field base_credentials)" "F-03: a URL with a password is refused, and the message holds no password"

# loadClient
assert_equals '{"publicKey":"pk-abc","secretKey":"sk-xyz","baseUrl":"http://localhost:3000"}' "$(field options)" "loadClient: builds the client from the variables"
assert_equals '"http://localhost:3000"' "$(field options_slash)" "loadClient: drops a trailing slash from the base URL"
assert_equals '"header Basic [redacted]"' "$(field redact_basic)" "redact: replaces the Basic authorisation value"
assert_equals 'true' "$(field legacy)" "baseUrlProblem: the version 3 variable name alone does not count"
LOAD_ERROR="$(field load_error)"
assert_contains "npm ci" "$LOAD_ERROR" "loadClient: a failed import says to run npm ci"
assert_contains "ravintio-zero/scripts/eval-langfuse" "$LOAD_ERROR" "loadClient: the message names the folder"
assert_not_contains "pk-abc" "$LOAD_ERROR" "loadClient: the message holds no public key"
assert_not_contains "sk-xyz" "$LOAD_ERROR" "loadClient: the message holds no secret key"

# S-007: a copy of the module in a folder with no node_modules must not load packages from a parent folder.
PKGS="@langfuse/client @langfuse/otel @langfuse/tracing @opentelemetry/api @opentelemetry/core @opentelemetry/exporter-trace-otlp-http @opentelemetry/otlp-exporter-base @opentelemetry/sdk-trace-base @opentelemetry/sdk-trace-node"
DECOY_ROOT="$TMP_ROOT/decoy"
mkdir -p "$DECOY_ROOT/a/b" "$DECOY_ROOT/own"
for base in "$DECOY_ROOT" "$DECOY_ROOT/own"; do
  for name in $PKGS; do
    mkdir -p "$base/node_modules/$name"
    printf '{"name":"%s","version":"0.0.0","type":"module","exports":"./index.js"}\n' "$name" > "$base/node_modules/$name/package.json"
    : > "$base/node_modules/$name/index.js"
  done
done
cp "$REPORTER" "$DECOY_ROOT/a/b/index.mjs"
cp "$REPORTER" "$DECOY_ROOT/own/index.mjs"
# The stub sdk.mjs stands in for the real one, so the check of the own folder decides alone.
for dir in "$DECOY_ROOT/a/b" "$DECOY_ROOT/own"; do
  cp "$(dirname "$REPORTER")/package.json" "$dir/package.json"
  printf 'export function createClient() { return { from: "loaded" }; }\n' > "$dir/sdk.mjs"
done
RESOLVE_DRIVER="$TMP_ROOT/resolve-driver.mjs"
cat > "$RESOLVE_DRIVER" <<'RESOLVE'
import { pathToFileURL } from 'node:url';

const { loadClient } = await import(pathToFileURL(process.argv[2]).href);
const env = { LANGFUSE_PUBLIC_KEY: 'pk-abc', LANGFUSE_SECRET_KEY: 'sk-xyz', LANGFUSE_BASE_URL: 'http://localhost:3000' };
try {
  const client = await loadClient(env);
  console.log('loaded=' + client.from);
} catch (error) {
  console.log('error=' + error.message);
}
RESOLVE
DECOY_OUT="$(node "$RESOLVE_DRIVER" "$DECOY_ROOT/a/b/index.mjs" 2>&1)"
assert_contains "error=" "$DECOY_OUT" "S-007: decoy packages in a parent folder do not load"
assert_contains "npm ci" "$DECOY_OUT" "S-007: the refusal says to run npm ci"
assert_not_contains "loaded=" "$DECOY_OUT" "S-007: the decoy never builds a client"
assert_not_contains "pk-abc" "$DECOY_OUT" "S-007: the refusal holds no key value"
OWN_OUT="$(node "$RESOLVE_DRIVER" "$DECOY_ROOT/own/index.mjs" 2>&1)"
assert_equals "loaded=loaded" "$OWN_OUT" "S-007: packages in the module's own node_modules pass the check"

# The manifest pins exact versions and names no version 3 package.
PIN="$(node -e "const d=require(process.argv[1]).dependencies;console.log(Object.values(d).every(v=>/^[0-9]+\.[0-9]+\.[0-9]+$/.test(v))&&!('langfuse' in d)&&d['@langfuse/client']==='6.2.0')" "$(cd "$(dirname "$REPORTER")" && pwd)/package.json")"
assert_equals "true" "$PIN" "package.json: exact pins, version 6 client, no version 3 package"

# AC-1: one tagged trace per brief.
item() { query calls "JSON.stringify(c.find(x=>x[0]==='recordItem')[1].$1)"; }
scores_for() { query calls "JSON.stringify(c.find(x=>x[0]==='createScores')[1].filter(s=>s.traceId==='$1').map(s=>s.name))"; }
assert_equals "3" "$(field count)" "AC-1: reportRun returns the trace count"
assert_equals "3" "$(query calls "c.filter(x=>x[0]==='recordItem').length")" "AC-1: the client records three traces"
assert_equals '["skill:ravintio-plan","commit:abcdef1234567890","model:opus"]' "$(item tags)" "AC-1: each trace holds the skill, commit, and model tags"
assert_equals "3" "$(query calls "c.filter(x=>x[0]==='recordItem'&&x[1].tags.join()==='skill:ravintio-plan,commit:abcdef1234567890,model:opus').length")" "AC-1: all three traces hold the tags"
assert_equals '{"skill":"ravintio-plan","skillCommit":"abcdef1234567890","model":"opus","note":"ok"}' "$(item metadata)" "AC-1: the trace metadata holds the note"
assert_equals '"01-brief"' "$(item name)" "AC-1: the trace takes the brief name"
assert_equals '"ravintio-plan@abcdef1-opus"' "$(item runName)" "AC-1: the experiment name holds the skill, seven characters of commit, and model"
assert_equals '"ds-1"' "$(item item.datasetId)" "AC-1: the trace links the dataset item"
assert_equals '{"datasetName":"ravintio-skill-evaluation","id":"01-brief","input":{"brief":"01-brief"}}' "$(query calls "JSON.stringify(c.find(x=>x[0]==='createDatasetItem')[1])")" "AC-1: one dataset item per brief"
assert_equals '1' "$(query calls "c.filter(x=>x[0]==='createDataset').length")" "AC-1: the dataset is created once"
assert_equals '["createDataset","ravintio-skill-evaluation"]' "$(query calls "JSON.stringify(c[0])")" "AC-1: the dataset takes the fixed name"
assert_equals 'flushTraces,createScores,shutdown' "$(query calls "c.slice(-3).map(x=>x[0]).join()")" "AC-1: traces flush, then scores go, then the client stops"

# AC-2: one score per present rubric item.
assert_equals '["workflow","criteria","tool_calls","tokens","cost_usd"]' "$(scores_for trace-1)" "AC-2: a full row gets all five scores"
assert_equals '["workflow"]' "$(scores_for trace-2)" "AC-2: a row with null items gets only the workflow score"
assert_equals '["workflow","tool_calls","tokens"]' "$(scores_for trace-3)" "AC-2: a criteria total of 0 gets no criteria score"
assert_equals '75' "$(query calls "c.find(x=>x[0]==='createScores')[1].find(s=>s.traceId==='trace-1'&&s.name==='criteria').value")" "AC-2: criteria is met over total as a percentage"
assert_equals '{"id":"trace-1-cost_usd","traceId":"trace-1","name":"cost_usd","value":0.5,"dataType":"NUMERIC"}' "$(query calls "JSON.stringify(c.find(x=>x[0]==='createScores')[1].find(s=>s.name==='cost_usd'))")" "AC-2: the cost score holds the cost and a stable id"

# AC-3: an empty run.
assert_equals "0" "$(field empty_count)" "AC-3: an empty run returns 0"
assert_equals '[]' "$(field empty_calls)" "AC-3: an empty run calls nothing on the client"

print_summary
