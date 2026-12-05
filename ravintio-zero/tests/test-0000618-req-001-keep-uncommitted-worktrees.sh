#!/usr/bin/env bash
# 0000618 req-001: initiative-cleanup.mjs keeps a worktree with uncommitted files.
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ZERO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
source "$SCRIPT_DIR/helpers/git-isolation.sh"

CLEAN="$ZERO_DIR/scripts/initiative-cleanup.mjs"
WORK="$(mktemp -d "${TMPDIR:-/tmp}/ravintio_keep_dirty.XXXXXX")"
isolate_git_env
exit_on_signal
trap 'remove_git_isolation; rm -rf "$WORK"' EXIT

G() { git -c user.name=t -c user.email=t@example.com "$@"; }

# make_root <name>: a git repo that ignores .t/ and holds plan/.initiative-worktrees/step-1.
make_root() {
  local d="$WORK/$1"
  mkdir -p "$d/plan" && G -C "$d" init -q -b main
  printf '.t/\nplan/.initiative-worktrees/\n' > "$d/.gitignore"
  G -C "$d" add .gitignore && G -C "$d" commit -q -m init
  mkdir -p "$d/plan/.initiative-worktrees"
  G -C "$d" worktree add -q -b feat/a "$d/plan/.initiative-worktrees/step-1"
  echo "$d"
}

run() { local root="$1"; shift; OUT="$(node "$CLEAN" --root "$root" "$@" 2>&1)"; CODE=$?; }
WT=plan/.initiative-worktrees/step-1

echo "=== req-001 AC-1: an untracked file keeps the worktree ==="
R="$(make_root untracked)"
echo work > "$R/$WT/notes.txt"
run "$R" --id 0000001-demo
assert_equals "0" "$CODE" "AC-1: exits 0"
assert_equals "yes" "$([ -f "$R/$WT/notes.txt" ] && echo yes || echo no)" "AC-1: the file stays"
assert_contains "I-E Delivery: Kept: $WT has uncommitted files" "$OUT" "AC-1: Kept line"

echo "=== req-001 AC-1: a modified tracked file keeps the worktree ==="
R="$(make_root modified)"
echo change >> "$R/$WT/.gitignore"
run "$R" --id 0000001-demo
assert_equals "yes" "$([ -d "$R/$WT" ] && echo yes || echo no)" "AC-1: the worktree stays"
assert_contains "I-E Delivery: Kept: $WT has uncommitted files" "$OUT" "AC-1: Kept line for a modified file"

echo "=== req-001 AC-2: an ignored file does not keep the worktree ==="
R="$(make_root ignored)"
mkdir -p "$R/$WT/.t" && echo scratch > "$R/$WT/.t/out.txt"
run "$R" --id 0000001-demo
assert_equals "0" "$CODE" "AC-2: exits 0"
assert_equals "no" "$([ -e "$R/$WT" ] && echo yes || echo no)" "AC-2: the worktree is gone"
assert_contains "I-E Delivery: Removed: $WT" "$OUT" "AC-2: Removed line"

echo "=== req-001 AC-3: a failed git check keeps the folder ==="
R="$(make_root failed)"
mkdir -p "$R/plan/.initiative-worktrees/step-9"
run "$R" --id 0000001-demo
assert_equals "0" "$CODE" "AC-3: exits 0"
assert_equals "yes" "$([ -d "$R/plan/.initiative-worktrees/step-9" ] && echo yes || echo no)" "AC-3: the folder stays"
assert_contains "I-E Delivery: Kept: plan/.initiative-worktrees/step-9" "$OUT" "AC-3: Kept line"

echo "=== req-001: the script no longer forces removal ==="
assert_equals "0" "$(grep -c -- '--force' "$CLEAN")" "no --force in the script"

print_summary
