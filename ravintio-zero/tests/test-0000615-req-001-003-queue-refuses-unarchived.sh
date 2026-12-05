#!/usr/bin/env bash
# Tests for feature 0000615-queue-refuses-unarchived-plan, req-001 to req-003: the merge queue
# stops before the merge when the PR head holds plan/current/ or lacks an archive build report.
# Each world is a temp bare remote, a clone, an initiative branch with a chart, a step branch, and
# a fake `gh` shim that performs real git merges on the bare remote.

set -uo pipefail
export MQ_POLL_MS=20

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
source "$SCRIPT_DIR/helpers/queue-archive.sh"

TOOL="$SCRIPT_DIR/../scripts/merge-queue.mjs"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null

CHART_REL="plan/current-initiative/initiative.md"

write_gh_shim() {
  cat > "$1" <<'SHIM'
#!/usr/bin/env bash
D="$FAKE_GH_DIR"
echo "$*" >> "$D/calls.log"
[ "$1" = "pr" ] || exit 2
sub="$2"; k="$3"
case "$sub" in
  view)
    if [[ "$*" == *mergeCommit* ]]; then
      printf '{"mergeCommit":{"oid":"%s"}}\n' "$(cat "$D/pr-$k.merge")"
    elif [[ "$*" == *headRefOid* ]]; then
      printf '{"headRefOid":"%s","mergeable":"MERGEABLE","mergeStateStatus":"CLEAN"}\n' \
        "$(git --git-dir "$FAKE_REMOTE" rev-parse "refs/heads/$(cat "$D/pr-$k.head")" 2>/dev/null)"
    else
      printf '{"title":"%s","headRefName":"%s","baseRefName":"%s"}\n' \
        "$(cat "$D/pr-$k.title")" "$(cat "$D/pr-$k.head")" "$(cat "$D/pr-$k.base")"
    fi ;;
  checks)
    echo '[{"name":"unit-tests","bucket":"pass"}]'; exit 0 ;;
  merge)
    head="$(cat "$D/pr-$k.head")"; base="$(cat "$D/pr-$k.base")"
    t="$(mktemp -d)"
    git clone -q --branch "$base" "$FAKE_REMOTE" "$t/c" || exit 1
    cd "$t/c" || exit 1
    git merge --squash "origin/$head" >/dev/null || exit 1
    git commit -q -m "$(cat "$D/pr-$k.title")" || exit 1
    git rev-parse HEAD > "$D/pr-$k.merge"
    git push -q origin "$base" || exit 1
    git push -q origin --delete "$head" || exit 1
    rm -rf "$t" ;;
  *) exit 2 ;;
esac
SHIM
  chmod +x "$1"
}

# make_world NAME MODE: sets W, CLONE, REMOTE, GH_BIN, FAKE_GH_DIR.
# MODE shapes the step 2 branch: clean, current, noarchive, otherid.
make_world() {
  W="$WORK/$1"; REMOTE="$W/remote.git"; CLONE="$W/clone"; FAKE_GH_DIR="$W/gh"
  mkdir -p "$FAKE_GH_DIR"
  git init -q --bare -b main "$REMOTE"
  git clone -q "$REMOTE" "$CLONE" 2>/dev/null
  (
    cd "$CLONE" || exit 1
    git checkout -q -b initiative/x
    mkdir -p docs ravintio-zero plan/current-initiative
    printf -- '---\nversion: "0.57.0"\n---\n# About\n\n| Version | `0.57.0` |\n' > docs/about.md
    printf 'id: demo\nversion: "0.57.0"\n' > product.yml
    printf 'id: demo\nversion: "0.57.0"\n' > ravintio-zero/component.yml
    cat > "$CHART_REL" <<'CHART'
# Initiative: demo

**Status:** active
**Position:** 1

## Steps

| Step | Feature id | Title | Backlog entries | Bump | Version | Status |
|------|------------|-------|-----------------|------|---------|--------|
| 1 | 0000401-first-thing | First thing | 0000001 | minor | | pending |
| 2 | 0000402-second-thing | Second thing | 0000002 | minor | | pending |

## Notes

Closing text.
CHART
    git add -A && git commit -q -m "base" && git push -q origin initiative/x
    git checkout -q -b feat/s2 initiative/x
    echo "step 2" > step-2.txt
    case "$2" in
      clean) add_step_archive 2 ;;
      current) add_step_archive 2; mkdir -p plan/current; echo design > plan/current/design.md ;;
      noarchive) ;;
      otherid)
        mkdir -p plan/_archive/0000402-second-thing-extra-2026-01-01
        echo report > plan/_archive/0000402-second-thing-extra-2026-01-01/build-report.md ;;
    esac
    git add -A && git commit -q -m "feat: step 2" && git push -q origin feat/s2
    git checkout -q initiative/x
  ) >/dev/null 2>&1
  write_gh_shim "$W/gh-bin"
  GH_BIN="$W/gh-bin"
  echo "0000402: Second thing" > "$FAKE_GH_DIR/pr-12.title"
  echo "feat/s2" > "$FAKE_GH_DIR/pr-12.head"
  echo "initiative/x" > "$FAKE_GH_DIR/pr-12.base"
}

run_mq() {
  OUT="$(GH_BIN="$GH_BIN" FAKE_GH_DIR="$FAKE_GH_DIR" FAKE_REMOTE="$REMOTE" node "$TOOL" "$@" 2>&1)"
  CODE=$?
}

head_sha() { git --git-dir="$REMOTE" rev-parse "refs/heads/$1" 2>/dev/null; }

# assert_refused LABEL MESSAGE: the run stopped with MESSAGE and changed nothing.
assert_refused() {
  assert_equals "1" "$CODE" "$1: the queue exits 1"
  assert_contains "$2" "$OUT" "$1: the Blocked line names the problem"
  assert_not_contains "pr merge" "$(cat "$FAKE_GH_DIR/calls.log")" "$1: gh was not asked to merge"
  assert_equals "$BASE_SHA" "$(head_sha initiative/x)" "$1: the base branch is unchanged"
  assert_equals "$HEAD_SHA" "$(head_sha feat/s2)" "$1: the PR branch is unchanged"
  assert_equals "" "$(git --git-dir="$REMOTE" tag -l)" "$1: no tag"
}

# ---------------------------------------------------------------- REQ-001 plan/current on the head
make_world current current
BASE_SHA="$(head_sha initiative/x)"; HEAD_SHA="$(head_sha feat/s2)"
run_mq run --step 2 --pr 12 --root "$CLONE"
assert_refused "REQ-001 AC-1" "step 2 PR #12 still holds plan/current/. Archive the run before the merge."

# ---------------------------------------------------------------- REQ-002 no archive build report
make_world noarchive noarchive
BASE_SHA="$(head_sha initiative/x)"; HEAD_SHA="$(head_sha feat/s2)"
run_mq run --step 2 --pr 12 --root "$CLONE"
assert_refused "REQ-002 AC-1" "step 2 PR #12 has no archived build report. Archive the run before the merge."

make_world otherid otherid
BASE_SHA="$(head_sha initiative/x)"; HEAD_SHA="$(head_sha feat/s2)"
run_mq run --step 2 --pr 12 --root "$CLONE"
assert_refused "REQ-002 AC-2" "has no archived build report"

# ---------------------------------------------------------------- REQ-003 a clean head merges
make_world clean clean
run_mq run --step 2 --pr 12 --root "$CLONE"
assert_equals "0" "$CODE" "REQ-003 AC-1: a head with an archive build report and no plan/current merges ($OUT)"
assert_contains "pr merge 12 --squash --delete-branch" "$(cat "$FAKE_GH_DIR/calls.log")" "REQ-003 AC-1: gh was asked to merge"

echo "=== REQ-001 and REQ-002: the roadmap standards name the head check ==="
assert_rule rm-mq-archived-head 'plan/_archive/{feature-id}-{date}/build-report.md'

print_summary
