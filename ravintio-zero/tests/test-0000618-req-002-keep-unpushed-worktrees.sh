#!/usr/bin/env bash
# 0000618 req-002: initiative-cleanup.mjs keeps a worktree with unpushed commits.
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ZERO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
source "$SCRIPT_DIR/helpers/git-isolation.sh"

CLEAN="$ZERO_DIR/scripts/initiative-cleanup.mjs"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/ravintio_keep_unpushed.XXXXXX")"
isolate_git_env
exit_on_signal
trap 'remove_git_isolation; rm -rf "$WORK"' EXIT

G() { git -c user.name=t -c user.email=t@example.com "$@"; }
WT=plan/.initiative-worktrees/step-1

# make_root <name> <remote>: a repo with one worktree. With remote=yes, origin is a bare repo that holds main.
make_root() {
  local d="$WORK/$1"
  mkdir -p "$d" && G -C "$d" init -q -b main
  printf 'plan/.initiative-worktrees/\n' > "$d/.gitignore"
  G -C "$d" add .gitignore && G -C "$d" commit -q -m init
  if [ "$2" = yes ]; then
    G init -q --bare "$WORK/$1.git" && G -C "$d" remote add origin "$WORK/$1.git"
    G -C "$d" push -q origin main
  fi
  mkdir -p "$d/plan/.initiative-worktrees"
  G -C "$d" worktree add -q -b feat/a "$d/$WT"
  echo "$d"
}

# commit_in <worktree>: adds one committed file.
commit_in() { echo x > "$1/f.txt" && G -C "$1" add f.txt && G -C "$1" commit -q -m work; }

run() { local root="$1"; shift; OUT="$(node "$CLEAN" --root "$root" "$@" 2>&1)"; CODE=$?; }

echo "=== req-002 AC-1: an unpushed commit keeps the worktree ==="
R="$(make_root unpushed yes)"
commit_in "$R/$WT"
run "$R" --id 0000001-demo
assert_equals "0" "$CODE" "AC-1: exits 0"
assert_equals "yes" "$([ -d "$R/$WT" ] && echo yes || echo no)" "AC-1: the worktree stays"
assert_contains "I-E Delivery: Kept: $WT has unpushed commits" "$OUT" "AC-1: Kept line"

echo "=== req-002 AC-1: a commit past the upstream keeps the worktree ==="
R="$(make_root upstream yes)"
G -C "$R/$WT" push -q -u origin feat/a
commit_in "$R/$WT"
run "$R" --id 0000001-demo
assert_equals "yes" "$([ -d "$R/$WT" ] && echo yes || echo no)" "AC-1: the worktree stays"
assert_contains "I-E Delivery: Kept: $WT has unpushed commits" "$OUT" "AC-1: Kept line with an upstream"

echo "=== req-002 AC-2: a clean, pushed worktree goes ==="
R="$(make_root pushed yes)"
commit_in "$R/$WT"
G -C "$R/$WT" push -q -u origin feat/a
run "$R" --id 0000001-demo
assert_equals "0" "$CODE" "AC-2: exits 0"
assert_equals "no" "$([ -e "$R/$WT" ] && echo yes || echo no)" "AC-2: the folder is gone"
assert_equals "1" "$(G -C "$R" worktree list | wc -l | tr -d ' ')" "AC-2: git lists only the main tree"

echo "=== req-002 AC-3: a repo with no origin skips the check ==="
R="$(make_root noremote no)"
commit_in "$R/$WT"
run "$R" --id 0000001-demo
assert_equals "no" "$([ -e "$R/$WT" ] && echo yes || echo no)" "AC-3: the worktree is gone"
assert_contains "I-E Delivery: Removed: $WT" "$OUT" "AC-3: Removed line"

echo "=== req-002: a worktree that fails both checks prints the uncommitted line only ==="
R="$(make_root both yes)"
commit_in "$R/$WT"
echo y > "$R/$WT/g.txt"
run "$R" --id 0000001-demo
assert_contains "has uncommitted files" "$OUT" "both: uncommitted line"
assert_not_contains "has unpushed commits" "$OUT" "both: no unpushed line"

print_summary
