#!/usr/bin/env bash
# Tests for feature 0000619 REQ-001: initiative-activate.mjs takes a draft for an early branch.
# AC-1: an early branch with no draft activates from a named draft in one PR.
# AC-2: with no draft to use, the script blocks and shows the draft-path form.
# AC-3: an unsafe or uncharted named path blocks before any branch change.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

SCRIPT="${INITIATIVE_ACTIVATE:-$SCRIPT_DIR/../scripts/initiative-activate.mjs}"

TMP_ROOT="$(mktemp -d)"
trap 'rm -rf "$TMP_ROOT"' EXIT

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.test
export GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.test
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null

ID="0000500-demo"
BRANCH="initiative/$ID"
FEAT="feat/$ID-activate"

# Fake gh: records calls and answers auth, pr create, pr list, pr checks, and pr merge.
FAKE_BIN="$TMP_ROOT/bin"
mkdir -p "$FAKE_BIN"
cat > "$FAKE_BIN/gh" <<'GH'
#!/usr/bin/env bash
echo "$*" >> "$GH_LOG"
case "$1 $2" in
  "auth status") exit 0 ;;
  "pr create") touch "$GH_LOG.pr"; echo "https://example.test/o/r/pull/7"; exit 0 ;;
  "pr list") [ -f "$GH_LOG.pr" ] && echo 7; exit 0 ;;
  "pr checks") case "$*" in *--json*) echo 1 ;; esac; exit 0 ;;
esac
exit 0
GH
chmod +x "$FAKE_BIN/gh"

write_draft() {
  mkdir -p "$(dirname "$1")"
  cat > "$1" <<MD
---
title: "Initiative: 0000500 - demo"
status: "$2"  # proposed | charted | active | delivered | blocked
---
# Initiative: 0000500 - demo

**Branch:** initiative/0000500-demo
**Status:** $2
MD
}

# early_repo : prints a dir with a bare origin.git and a work repo on main. Origin holds
# initiative/$ID with one backlog chore commit and no draft. The work repo has no draft yet.
early_repo() {
  local d; d="$(mktemp -d "$TMP_ROOT/r.XXXXXX")"
  git init -q --bare -b main "$d/origin.git"
  git init -q -b main "$d/work"
  (cd "$d/work" && echo x > README.md && git add -A && git commit -q -m init \
    && git remote add origin "$d/origin.git" && git push -q origin main \
    && git checkout -q -b "$BRANCH" && mkdir -p plan/backlog/0000501-x && echo e > plan/backlog/0000501-x/entry.md \
    && git add -A && git commit -q -m "backlog chore" && git push -q origin "$BRANCH" \
    && git checkout -q main && git branch -q -D "$BRANCH")
  echo "$d"
}

activate() {
  local d="$1"; shift
  (cd "$d/work" && env GH_LOG="$d/gh.log" PATH="$FAKE_BIN:$PATH" node "$SCRIPT" "$@" > "$d/out" 2>&1)
  echo $? > "$d/code"
}
code() { cat "$1/code"; }
remote_has() { git -C "$1/origin.git" rev-parse --verify -q "refs/heads/$2" >/dev/null && echo y || echo n; }

echo ""
echo "=== AC-1: an early branch activates from a named draft ==="
d="$(early_repo)"
write_draft "$d/work/plan/roadmap/$ID/initiative.md" charted
branch_sha="$(git -C "$d/origin.git" rev-parse "$BRANCH")"
activate "$d" --yes "plan/roadmap/$ID"
assert_equals "0" "$(code "$d")" "AC-1: exits 0"
assert_not_contains "holds no draft" "$(cat "$d/out")" "AC-1: no holds-no-draft block"
assert_equals "$branch_sha" "$(git -C "$d/origin.git" rev-parse "$BRANCH")" "AC-1: early branch not moved before the PR"
assert_equals "y" "$(remote_has "$d" "$FEAT")" "AC-1: feature branch on origin"
assert_equals "1" "$(grep -c '^pr create' "$d/gh.log")" "AC-1: one PR opened"
assert_contains "--base $BRANCH" "$(cat "$d/gh.log")" "AC-1: PR targets the early branch"
assert_contains 'status: "active"' "$(git -C "$d/work" show "$FEAT:plan/current-initiative/initiative.md")" "AC-1: active initiative written"
assert_contains "plan/backlog/0000501-x/entry.md" "$(git -C "$d/work" ls-tree -r --name-only "$FEAT")" "AC-1: branch keeps the backlog chore commit"
assert_not_contains "plan/roadmap/$ID" "$(git -C "$d/work" ls-tree -r --name-only "$FEAT")" "AC-1: no draft folder on the feature branch"
assert_contains "pr merge 7 --squash --delete-branch" "$(cat "$d/gh.log")" "AC-1: squash merge with branch delete"
assert_not_contains "--force" "$(cat "$d/gh.log")" "AC-1: no force flag to gh"

echo ""
echo "=== AC-2: no draft to use blocks and shows the path form ==="
d="$(early_repo)"
activate "$d" --yes
assert_equals "1" "$(code "$d")" "AC-2: exits 1"
assert_contains "I-B Activate: Blocked:" "$(cat "$d/out")" "AC-2: block line"
assert_contains "draft path" "$(cat "$d/out")" "AC-2: names the draft-path form"
assert_not_contains "pr create" "$(cat "$d/gh.log" 2>/dev/null)" "AC-2: no PR opened"
assert_equals "" "$(git -C "$d/work" branch --list 'feat/*')" "AC-2: no feature branch cut"

echo ""
echo "=== AC-3: an unsafe or uncharted path blocks before any change ==="
d="$(early_repo)"
write_draft "$d/outside/$ID/initiative.md" charted
activate "$d" --yes "../outside/$ID"
assert_equals "1" "$(code "$d")" "AC-3: path outside the root exits 1"
assert_contains "Blocked:" "$(cat "$d/out")" "AC-3: outside path is Blocked"
assert_equals "" "$(git -C "$d/work" branch --list 'feat/*')" "AC-3: outside path cuts no branch"

d="$(early_repo)"
write_draft "$d/real/$ID/initiative.md" charted
mkdir -p "$d/work/plan/roadmap"
ln -s "$d/real/$ID" "$d/work/plan/roadmap/$ID"
activate "$d" --yes "plan/roadmap/$ID"
assert_equals "1" "$(code "$d")" "AC-3: symlinked path exits 1"
assert_contains "Blocked:" "$(cat "$d/out")" "AC-3: symlink is Blocked"
assert_equals "" "$(git -C "$d/work" branch --list 'feat/*')" "AC-3: symlink cuts no branch"

d="$(early_repo)"
write_draft "$d/work/plan/roadmap/$ID/initiative.md" proposed
activate "$d" --yes "plan/roadmap/$ID"
assert_equals "1" "$(code "$d")" "AC-3: uncharted draft exits 1"
assert_contains "charted" "$(cat "$d/out")" "AC-3: names the charted status"
assert_equals "" "$(git -C "$d/work" branch --list 'feat/*')" "AC-3: uncharted draft cuts no branch"

print_summary
