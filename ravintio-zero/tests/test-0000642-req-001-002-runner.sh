#!/usr/bin/env bash
# Tests for feature 0000642 REQ-001 and REQ-002: eval-run.mjs scores fixed briefs and refuses to spend model calls in CI.
# REQ-001 AC-1: a score per brief. AC-2: breaches lower the score. AC-3: a failed run scores 0 and the rest continue.
# REQ-002 AC-1: CI refusal. AC-2: no --yes refusal. AC-3: no workflow runs the runner.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SCRIPT="${EVAL_RUN:-$SCRIPT_DIR/../scripts/eval-run.mjs}"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.test
export GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.test
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null
unset CI GITHUB_ACTIONS

# A small repo to clone, and three briefs. The brief text carries a marker the stub reads.
REPO="$TMP_ROOT/repo"
git init -q -b main "$REPO"
echo seed > "$REPO/seed.txt"
git -C "$REPO" add seed.txt
git -C "$REPO" commit -q -m seed

BRIEFS="$TMP_ROOT/briefs"
mkdir -p "$BRIEFS"
for n in 1 2 3; do
  printf '# Brief %s\n\nMARKER-%s\n' "$n" "$n" > "$BRIEFS/0$n-brief.md"
done

# Stub claude: records each call, then writes a run folder. FAIL_ON names a marker that exits 1.
# BLOCK_ON names a marker whose build log holds two Blocked lines. NOFOLDER_ON writes no run folder.
STUB="$TMP_ROOT/claude-stub"
cat > "$STUB" <<'STUB'
#!/usr/bin/env bash
echo "call" >> "$STUB_LOG"
prompt="$*"
case "$prompt" in *"${FAIL_ON:-NEVER}"*) exit 1 ;; esac
case "$prompt" in *"${NOFOLDER_ON:-NEVER}"*) exit 0 ;; esac
dir="plan/_archive/run-$$"
mkdir -p "$dir"
{
  echo "# Build Log"
  echo
  echo "### P0: Discovery"
  echo
  case "$prompt" in *"${BLOCK_ON:-NEVER}"*) printf 'Blocked: one\n\nBlocked: two\n' ;; esac
} > "$dir/build-log.md"
exit 0
STUB
chmod +x "$STUB"

run() {
  : > "$TMP_ROOT/log"
  STUB_LOG="$TMP_ROOT/log" node "$SCRIPT" --repo "$REPO" --briefs "$BRIEFS" --out "$TMP_ROOT/out-$1" --claude "$STUB" "${@:2}" > "$TMP_ROOT/stdout" 2> "$TMP_ROOT/stderr"
  echo $? > "$TMP_ROOT/code"
}
calls() { wc -l < "$TMP_ROOT/log" | tr -d ' '; }

# REQ-001 AC-1: a score per brief.
run a --yes
assert_equals "0" "$(cat "$TMP_ROOT/code")" "REQ-001 AC-1: exit 0 after scoring every brief"
OUT="$(cat "$TMP_ROOT/stdout")"
assert_contains "| 01-brief | 100 |" "$OUT" "REQ-001 AC-1: brief 1 scores 100"
assert_contains "| 02-brief | 100 |" "$OUT" "REQ-001 AC-1: brief 2 scores 100"
assert_contains "| 03-brief | 100 |" "$OUT" "REQ-001 AC-1: brief 3 scores 100"
assert_equals "3" "$(calls)" "REQ-001 AC-1: one claude call per brief"

# REQ-001 AC-2: breaches lower the score.
BLOCK_ON=MARKER-2 run b --yes
OUT="$(cat "$TMP_ROOT/stdout")"
assert_contains "| 02-brief | 80 |" "$OUT" "REQ-001 AC-2: two Blocked lines score 80"
assert_contains "| 01-brief | 100 |" "$OUT" "REQ-001 AC-2: other briefs keep 100"

# REQ-001 AC-3: a failed run scores 0 and the rest continue.
FAIL_ON=MARKER-2 run c --yes
OUT="$(cat "$TMP_ROOT/stdout")"
assert_contains "| 02-brief | 0 |" "$OUT" "REQ-001 AC-3: a failed command scores 0"
assert_contains "| 03-brief | 100 |" "$OUT" "REQ-001 AC-3: the next brief still runs"
assert_equals "3" "$(calls)" "REQ-001 AC-3: all three briefs ran"
NOFOLDER_ON=MARKER-3 run d --yes
assert_contains "| 03-brief | 0 |" "$(cat "$TMP_ROOT/stdout")" "REQ-001 AC-3: no run folder scores 0"

# REQ-002 AC-1: CI refusal.
CI=true run e --yes
assert_equals "2" "$(cat "$TMP_ROOT/code")" "REQ-002 AC-1: CI exits 2"
assert_equals "0" "$(calls)" "REQ-002 AC-1: CI makes no claude call"
GITHUB_ACTIONS=true run f --yes
assert_equals "2" "$(cat "$TMP_ROOT/code")" "REQ-002 AC-1: GITHUB_ACTIONS exits 2"
assert_equals "0" "$(calls)" "REQ-002 AC-1: GITHUB_ACTIONS makes no claude call"

# REQ-002 AC-2: no --yes refusal.
run g
assert_equals "2" "$(cat "$TMP_ROOT/code")" "REQ-002 AC-2: no --yes exits 2"
assert_equals "0" "$(calls)" "REQ-002 AC-2: no --yes makes no claude call"
assert_contains "3 briefs" "$(cat "$TMP_ROOT/stderr")" "REQ-002 AC-2: the refusal names the brief count"

# REQ-002 AC-3: no workflow runs the runner.
ROOT="$(repo_root "$SCRIPT_DIR")"
found="$(grep -rl "eval-run" "$ROOT/.github/workflows" 2>/dev/null || true)"
assert_equals "" "$found" "REQ-002 AC-3: no workflow file names eval-run"

print_summary
