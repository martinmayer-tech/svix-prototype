#!/usr/bin/env bash
# Tests for feature 0000643 REQ-004: no Langfuse key reaches a tracked file, an output file, or a log.
# AC-1: no key in runner output or files. AC-2: a failing client leaks no key.
# AC-3: no tracked file holds a string that matches a Langfuse key.
# S-004: the child claude process gets no LANGFUSE_ variable. The output scrub is a second layer.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SCRIPT="${EVAL_RUN:-$SCRIPT_DIR/../scripts/eval-run.mjs}"
ROOT="$(repo_root "$SCRIPT_DIR")"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.test
export GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.test
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
unset CI GITHUB_ACTIONS LANGFUSE_PUBLIC_KEY LANGFUSE_SECRET_KEY LANGFUSE_BASE_URL LANGFUSE_BASEURL

REPO="$TMP_ROOT/repo"
git init -q -b main "$REPO"
echo seed > "$REPO/seed.txt"
git -C "$REPO" add seed.txt
git -C "$REPO" commit -q -m seed

BRIEFS="$TMP_ROOT/briefs"
mkdir -p "$BRIEFS"
printf '# Brief 1\n\nMARKER-1\n' > "$BRIEFS/01-brief.md"

# The stub prints every LANGFUSE_ variable it sees, so a key that the runner passes on would reach claude-output.txt.
# It also prints KEEP_ME and STUB_ECHO. The first shows that other variables still pass. The second feeds the output scrub.
STUB="$TMP_ROOT/claude-stub"
cat > "$STUB" <<'STUB'
#!/usr/bin/env bash
dir="plan/_archive/run-$$"
mkdir -p "$dir"
printf '# Build Log\n\n### P0: Discovery\n\n' > "$dir/build-log.md"
env | grep '^LANGFUSE_'
env | grep '^OTEL_'
echo "KEEP_ME=${KEEP_ME:-unset}"
if [ -n "${STUB_ECHO:-}" ]; then echo "echoed ${STUB_ECHO}"; fi
echo '{"total_cost_usd":0.1,"num_turns":3,"usage":{"input_tokens":1}}'
exit 0
STUB
chmod +x "$STUB"

# A fake client. With FAKE_FAIL set, its upload error holds both key values.
FAKE="$TMP_ROOT/fake-langfuse.mjs"
cat > "$FAKE" <<'FAKE'
export function createClient(options) {
  let count = 0;
  return {
    async createDataset() {
      if (process.env.FAKE_FAIL) {
        const basic = Buffer.from(options.publicKey + ':' + options.secretKey).toString('base64');
        throw new Error('upload failed for ' + options.publicKey + ' and ' + options.secretKey + ' with Basic ' + basic);
      }
    },
    async createDatasetItem(arg) { return { id: arg.id, datasetId: 'ds-1', input: arg.input }; },
    async recordItem() { count += 1; return { traceId: 'trace-' + count }; },
    async flushTraces() {},
    async createScores() { return { message: 'Accepted' }; },
    async shutdown() {},
  };
}
FAKE

# Build each key at run time, so this file holds no string that matches the key pattern.
PK="pk-lf-""0123abcd-4567"
SK="sk-lf-""89ef0123-abcd"

run() {
  LANGFUSE_PUBLIC_KEY="$PK" LANGFUSE_SECRET_KEY="$SK" LANGFUSE_BASE_URL="http://localhost:37300" LANGFUSE_BASEURL="http://localhost:37300" KEEP_ME=yes \
    node "$SCRIPT" --repo "$REPO" --briefs "$BRIEFS" --out "$TMP_ROOT/out-$1" --claude "$STUB" --yes --langfuse --langfuse-module "$FAKE" \
    > "$TMP_ROOT/stdout" 2> "$TMP_ROOT/stderr"
  echo $? > "$TMP_ROOT/code"
}

# AC-1: a normal run leaves no key in any output.
run a
assert_equals "0" "$(cat "$TMP_ROOT/code")" "AC-1: the run exits 0"
LEAK="$(cat "$TMP_ROOT/stdout" "$TMP_ROOT/stderr" "$TMP_ROOT/out-a/results.json" "$TMP_ROOT/out-a/01-brief/claude-output.txt")"
assert_not_contains "$PK" "$LEAK" "AC-1: the public key appears in no output"
assert_not_contains "$SK" "$LEAK" "AC-1: the secret key appears in no output"

# AC-2: a failing client prints one redacted line.
FAKE_FAIL=1 run b
assert_equals "1" "$(cat "$TMP_ROOT/code")" "AC-2: the exit code is 1"
assert_contains "[redacted]" "$(cat "$TMP_ROOT/stderr")" "AC-2: the line holds [redacted]"
LEAK="$(cat "$TMP_ROOT/stdout" "$TMP_ROOT/stderr" "$TMP_ROOT/out-b/results.json" "$TMP_ROOT/out-b/01-brief/claude-output.txt")"
assert_not_contains "$PK" "$LEAK" "AC-2: no public key after a failure"
assert_not_contains "$SK" "$LEAK" "AC-2: no secret key after a failure"
assert_not_contains "$(printf '%s:%s' "$PK" "$SK" | base64 | tr -d '\n')" "$LEAK" "AC-2: no Basic authorisation value after a failure"

# S-004: the child sees no LANGFUSE_ variable, and it still sees other variables.
CHILD_OUT="$(cat "$TMP_ROOT/out-a/01-brief/claude-output.txt")"
assert_not_contains "LANGFUSE_" "$CHILD_OUT" "S-004: the child process sees no LANGFUSE_ variable"
assert_contains "KEEP_ME=yes" "$CHILD_OUT" "S-004: the child process still sees other variables"
LANGFUSE_INIT_PROJECT_SECRET_KEY="$SK" OTEL_EXPORTER_OTLP_HEADERS="authorization=$SK" OTEL_SERVICE_NAME=kept run d
CHILD_OUT="$(cat "$TMP_ROOT/out-d/01-brief/claude-output.txt")"
assert_not_contains "LANGFUSE_" "$CHILD_OUT" "F-05: the child sees no other LANGFUSE_ variable"
assert_not_contains "OTEL_EXPORTER_OTLP_HEADERS" "$CHILD_OUT" "F-05: the child sees no OTEL variable that holds a key"
assert_contains "OTEL_SERVICE_NAME=kept" "$CHILD_OUT" "F-05: the child keeps an OTEL variable with no key"
STUB_ECHO="$PK and $SK" run c
SCRUBBED="$(cat "$TMP_ROOT/out-c/01-brief/claude-output.txt")"
assert_contains "echoed [redacted] and [redacted]" "$SCRUBBED" "S-004: the output scrub still redacts a key that the child prints"
assert_not_contains "$PK" "$SCRUBBED" "S-004: the scrubbed output holds no public key"
assert_not_contains "$SK" "$SCRUBBED" "S-004: the scrubbed output holds no secret key"

# AC-3: no tracked file holds a Langfuse key.
matches="$(cd "$ROOT" && git ls-files -z | xargs -0 grep -lE '[ps]k-lf-[0-9a-f-]{8,}' 2>/dev/null || true)"
assert_equals "" "$matches" "AC-3: no tracked file matches the key pattern"

print_summary
