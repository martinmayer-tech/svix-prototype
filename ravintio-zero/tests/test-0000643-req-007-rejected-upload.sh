#!/usr/bin/env bash
# Tests for feature 0000643 REQ-007: a rejected or failed upload exits 1 with the server message.
# AC-1: a 207 with a rejected score. AC-2: a 400 on the OTLP route. AC-3: an accepted upload exits 0.
# The first part uses a fake client over real HTTP and always runs. The second part uses the real
# packages and runs only when npm ci has filled scripts/eval-langfuse/node_modules.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SCRIPT="${EVAL_RUN:-$SCRIPT_DIR/../scripts/eval-run.mjs}"
PACKAGES="$(dirname "$SCRIPT")/eval-langfuse/node_modules/@langfuse/client/package.json"

TMP_ROOT="$(mktemp -d)"
SERVER_PID=""
cleanup() {
  if [ -n "$SERVER_PID" ]; then
    kill "$SERVER_PID" 2>/dev/null
    wait "$SERVER_PID" 2>/dev/null
  fi
  rm -rf "$TMP_ROOT"
}
trap cleanup EXIT

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.test
export GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.test
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
unset CI GITHUB_ACTIONS LANGFUSE_PUBLIC_KEY LANGFUSE_SECRET_KEY LANGFUSE_BASE_URL LANGFUSE_BASEURL
unset HTTP_PROXY HTTPS_PROXY http_proxy https_proxy

REPO="$TMP_ROOT/repo"
git init -q -b main "$REPO"
echo seed > "$REPO/seed.txt"
git -C "$REPO" add seed.txt
git -C "$REPO" commit -q -m seed

BRIEFS="$TMP_ROOT/briefs"
mkdir -p "$BRIEFS"
printf '# Brief 1\n' > "$BRIEFS/01-brief.md"
printf '# Brief 2\n' > "$BRIEFS/02-brief.md"

STUB="$TMP_ROOT/claude-stub"
cat > "$STUB" <<'STUB'
#!/usr/bin/env bash
dir="plan/_archive/run-$$"
mkdir -p "$dir"
printf '# Build Log\n\n### P0: Discovery\n\n' > "$dir/build-log.md"
echo '{"total_cost_usd":0.1,"num_turns":3,"usage":{"input_tokens":1}}'
STUB
chmod +x "$STUB"

# A stub Langfuse server. The mode file picks the fault. Each request goes to the log as "METHOD path".
SERVER="$TMP_ROOT/server.mjs"
cat > "$SERVER" <<'SERVER'
import { createServer } from 'node:http';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const [portFile, modeFile, logFile] = process.argv.slice(2);
const stamp = '2026-01-01T00:00:00.000Z';
createServer((req, res) => {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const path = req.url.split('?')[0];
    const mode = readFileSync(modeFile, 'utf8').trim();
    appendFileSync(logFile, `${req.method} ${path} ${req.headers['x-langfuse-ingestion-version'] || '-'}${req.headers['x-vendor-token'] ? ' vendor-token' : ''}\n`);
    const send = (status, body) => {
      res.writeHead(status, { 'content-type': 'application/json' });
      res.end(JSON.stringify(body));
    };
    let input = {};
    try { input = JSON.parse(Buffer.concat(chunks).toString()); } catch { input = {}; }
    if (path === '/api/public/projects') return send(200, { data: [{ id: 'project-1', name: 'p', metadata: {}, organization: { id: 'o', name: 'o' } }] });
    if (path === '/api/public/v2/datasets') return send(200, { id: 'ds-1', name: input.name, projectId: 'project-1', createdAt: stamp, updatedAt: stamp });
    if (path === '/api/public/dataset-items') return send(200, { id: input.id, datasetId: 'ds-1', datasetName: input.datasetName, input: input.input, status: 'ACTIVE', createdAt: stamp, updatedAt: stamp });
    if (path === '/api/public/otel/v1/traces') {
      if (mode === 'otel400') return send(400, { message: 'STUB-OTEL-REFUSED' });
      if (mode === 'partial') return send(200, { partialSuccess: { rejectedSpans: '1', errorMessage: 'STUB-SPAN-REJECTED' } });
      return send(200, {});
    }
    if (path === '/api/public/scores') {
      if (mode === 'empty') return send(200, {});
      if (mode === 'reject207') return send(207, { accepted: 9, rejected: 1, errors: [{ message: 'STUB-SCORE-REJECTED' }] });
      return send(202, { message: 'Accepted' });
    }
    return send(404, { message: 'STUB-NO-ROUTE' });
  });
}).listen(0, '127.0.0.1', function listening() {
  writeFileSync(portFile, String(this.address().port));
});
SERVER

echo ok > "$TMP_ROOT/mode"
: > "$TMP_ROOT/requests"
node "$SERVER" "$TMP_ROOT/port" "$TMP_ROOT/mode" "$TMP_ROOT/requests" &
SERVER_PID=$!
for _ in $(seq 1 100); do
  [ -s "$TMP_ROOT/port" ] && break
  node -e 'setTimeout(()=>{},50)'
done
assert_equals "yes" "$([ -s "$TMP_ROOT/port" ] && echo yes || echo no)" "stub server: listens"
BASE="http://127.0.0.1:$(cat "$TMP_ROOT/port")"
PK="pk-lf-""0123abcd-4567"
SK="sk-lf-""89ef0123-abcd"

# A fake client that sends the scores to the stub server, so the response handling of the reporter runs.
FAKE="$TMP_ROOT/fake-langfuse.mjs"
cat > "$FAKE" <<'FAKE'
export function createClient(options) {
  return {
    async createDataset() {},
    async createDatasetItem(arg) { return { id: arg.id, datasetId: 'ds-1', input: arg.input }; },
    async recordItem(arg) { return { traceId: arg.name }; },
    async flushTraces() {},
    async createScores(list) {
      const response = await fetch(options.baseUrl + '/api/public/scores', { method: 'POST', body: JSON.stringify(list) });
      return response.json();
    },
    async shutdown() {},
  };
}
FAKE

# run <label> <mode> [extra runner arguments]
run() {
  echo "$2" > "$TMP_ROOT/mode"
  : > "$TMP_ROOT/requests"
  LANGFUSE_PUBLIC_KEY="$PK" LANGFUSE_SECRET_KEY="$SK" LANGFUSE_BASE_URL="$BASE" \
    node "$SCRIPT" --repo "$REPO" --briefs "$BRIEFS" --out "$TMP_ROOT/out-$1" --claude "$STUB" --yes --langfuse "${@:3}" \
    > "$TMP_ROOT/stdout" 2> "$TMP_ROOT/stderr"
  echo $? > "$TMP_ROOT/code"
}
code() { cat "$TMP_ROOT/code"; }
errors() { cat "$TMP_ROOT/stderr"; }

run fake-reject reject207 --langfuse-module "$FAKE"
assert_equals "1" "$(code)" "AC-1: a 207 with a rejected score exits 1"
assert_contains "STUB-SCORE-REJECTED" "$(errors)" "AC-1: the server message prints"
assert_contains "| 01-brief | 100 |" "$(cat "$TMP_ROOT/stdout")" "AC-1: the table still prints"
assert_equals "yes" "$([ -s "$TMP_ROOT/out-fake-reject/results.json" ] && echo yes || echo no)" "AC-1: results.json stays"
run fake-empty empty --langfuse-module "$FAKE"
assert_equals "1" "$(code)" "F-11: a 200 with no score result exits 1"
run fake-ok ok --langfuse-module "$FAKE"
assert_equals "0" "$(code)" "AC-3: an accepted score batch exits 0"

if [ ! -f "$PACKAGES" ]; then
  echo "  SKIP: the real client tests need npm ci in scripts/eval-langfuse"
  print_summary
  exit $?
fi

run real-ok ok
assert_equals "0" "$(code)" "AC-3: the real client exits 0 when the server accepts everything"
assert_equals "" "$(errors | grep 'eval-run:' || true)" "AC-3: no failure line"
REQUESTS="$(cat "$TMP_ROOT/requests")"
assert_contains "POST /api/public/otel/v1/traces 4" "$REQUESTS" "real client: traces go to the OTLP route with ingestion version 4"
assert_contains "POST /api/public/scores" "$REQUESTS" "real client: scores go to the score route"
assert_contains "POST /api/public/v2/datasets" "$REQUESTS" "real client: the dataset is created"
assert_contains "POST /api/public/dataset-items" "$REQUESTS" "real client: the dataset items are created"
assert_not_contains "/api/public/ingestion" "$REQUESTS" "real client: nothing goes to the ingestion route"
assert_not_contains "dataset-run-items" "$REQUESTS" "real client: nothing goes to the old run item route"

export OTEL_EXPORTER_OTLP_HEADERS="x-vendor-token=other" LANGFUSE_LOG_LEVEL=debug LANGFUSE_DEBUG=true
run real-env ok
unset OTEL_EXPORTER_OTLP_HEADERS LANGFUSE_LOG_LEVEL LANGFUSE_DEBUG
assert_equals "0" "$(code)" "F-02: the run with other SDK settings exits 0"
assert_not_contains "vendor-token" "$(cat "$TMP_ROOT/requests")" "F-02: no header meant for another collector reaches Langfuse"
assert_not_contains "$PK" "$(cat "$TMP_ROOT/stdout" "$TMP_ROOT/stderr")" "F-13: a debug log level prints no key"

run real-reject reject207
assert_equals "1" "$(code)" "AC-1: the real client exits 1 on a 207 with a rejected score"
assert_contains "STUB-SCORE-REJECTED" "$(errors)" "AC-1: the real client prints the server message"

run real-otel otel400
assert_equals "1" "$(code)" "AC-2: a refused trace upload exits 1"
assert_contains "STUB-OTEL-REFUSED" "$(errors)" "AC-2: the server message prints"
assert_not_contains "$SK" "$(errors)" "AC-2: no secret key in the message"

run real-partial partial
assert_equals "1" "$(code)" "partial success: rejected spans exit 1"
assert_contains "STUB-SPAN-REJECTED" "$(errors)" "partial success: the server message prints"

print_summary
