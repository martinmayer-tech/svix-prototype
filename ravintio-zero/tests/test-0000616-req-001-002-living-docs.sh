#!/usr/bin/env bash
# Tests for feature 0000616-queue-resolves-living-docs, req-001 and req-002.
# The queue resolver handles the component registry, the dependency graph, and component docs.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

MODULE="${SF_MODULE:-$SCRIPT_DIR/../scripts/shared-files.mjs}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null

write_doc() {
  # write_doc FILE UPDATED ROW...
  local f="$1" updated="$2"; shift 2
  mkdir -p "$(dirname "$f")"
  {
    echo "# Doc"
    echo
    echo "Last updated: $updated"
    echo
    echo "| Id | Name |"
    echo "|----|------|"
    echo "| 1 | first |"
    for r in "$@"; do echo "| $r |"; done
  } > "$f"
}

# make_world NAME FILE [ours-line] [theirs-line]
# With a line pair, each side edits the first row to that text. Otherwise each side adds a row.
make_world() {
  R="$WORK/$1"
  local file="$2" ours="${3:-}" theirs="${4:-}"
  git init -q -b main "$R"
  (
    cd "$R" || exit 1
    write_doc "$file" base
    git add -A && git commit -q -m base
    git checkout -q -b feat
    if [ -n "$ours" ]; then write_doc "$file" step; sed -i.bak "s/| 1 | first |/| 1 | $ours |/" "$file"; rm -f "$file.bak"
    else write_doc "$file" step "2 | step row"; fi
    git add -A && git commit -q -m ours
    git checkout -q main
    if [ -n "$theirs" ]; then write_doc "$file" base2; sed -i.bak "s/| 1 | first |/| 1 | $theirs |/" "$file"; rm -f "$file.bak"
    else write_doc "$file" base2 "3 | base row"; fi
    git add -A && git commit -q -m theirs
    git checkout -q feat
    git merge -q main >/dev/null 2>&1
  )
}

resolve() {
  OUT="$(cd "$R" && node --input-type=module -e "
import { resolveSharedConflicts } from '$MODULE';
try { console.log(JSON.stringify(resolveSharedConflicts({ root: process.cwd() }))); }
catch (e) { console.log('ERROR: ' + e.message); process.exit(1); }
" 2>&1)"
  CODE=$?
}

is_shared() {
  node --input-type=module -e "
import { isShared } from '$MODULE';
console.log(isShared('$1'));
" 2>&1
}

check_merge() {
  # check_merge LABEL FILE: both rows and the PR's Last updated line stay.
  local label="$1" file="$2" text
  text="$(cat "$R/$file")"
  assert_equals "0" "$CODE" "$label: the resolver succeeds ($OUT)"
  assert_contains "| 2 | step row |" "$text" "$label: the step row stays"
  assert_contains "| 3 | base row |" "$text" "$label: the base row stays"
  assert_contains "Last updated: step" "$text" "$label: the step Last updated line stays"
  assert_not_contains "<<<<<<<" "$text" "$label: no conflict marker stays"
}

# ---------------------------------------------------------------- REQ-001
make_world registry docs/component-registry.md
resolve
check_merge "REQ-001 AC-1 registry" docs/component-registry.md

make_world graph docs/dependency-graph.md
resolve
check_merge "REQ-001 AC-2 graph" docs/dependency-graph.md

make_world registry-clash docs/component-registry.md "ours edit" "theirs edit"
resolve
assert_equals "1" "$CODE" "REQ-001 AC-3: a row that both sides changed makes the resolver throw"
assert_contains "component-registry.md" "$OUT" "REQ-001 AC-3: the error names the file"
assert_contains "<<<<<<<" "$(git -C "$R" diff 2>/dev/null; cat "$R/docs/component-registry.md")" "REQ-001 AC-3: the file keeps its conflict markers"

# ---------------------------------------------------------------- REQ-002
make_world component-doc src/cli/docs/commands.md
resolve
check_merge "REQ-002 AC-1 component doc" src/cli/docs/commands.md

assert_equals "true" "$(is_shared src/cli/docs/a.md)" "REQ-002 AC-2: a component doc matches"
assert_equals "false" "$(is_shared src/cli/docs/x/a.md)" "REQ-002 AC-2: a deeper path does not match"
assert_equals "false" "$(is_shared src/cli/docs/a.txt)" "REQ-002 AC-2: a non-markdown file does not match"
assert_equals "false" "$(is_shared src/cli/other/a.md)" "REQ-002 AC-2: a file outside docs does not match"

make_world component-clash src/cli/docs/commands.md "ours edit" "theirs edit"
resolve
assert_equals "1" "$CODE" "REQ-002 AC-3: a row that both sides changed makes the resolver throw"

print_summary
