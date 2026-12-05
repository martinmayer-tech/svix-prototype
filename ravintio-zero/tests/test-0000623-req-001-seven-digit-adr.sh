#!/usr/bin/env bash
# Tests for feature 0000623-seven-digit-adr-collisions, req-001: the id-collisions module accepts
# ADR ids of four to seven digits and keeps the width of the id it renames.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

MODULE="${IC_MODULE:-$SCRIPT_DIR/../scripts/id-collisions.mjs}"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@t GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@t
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null

write_adr() {
  # write_adr REPO NUMBER SLUG TITLE_NUMBER
  cat > "$1/docs/adr/$2-$3.md" <<EOT
---
title: "ADR $4: Title $3"
status: "proposed"
---
# ADR-$2 - Title $3

**File:** \`docs/adr/$2-$3.md\`
EOT
}

# make_world NAME FEAT_ADR BASE_ADR COUNTER TITLE_NUMBER [EXTRA_BASE_ADR]
# COUNTER is the starting counter text, or "none" for a repo with no counter file.
# Sets R with the merge of main into feat done.
make_world() {
  R="$WORK/$1"
  mkdir -p "$R/docs/adr"
  git init -q -b main "$R"
  (
    cd "$R" || exit 1
    if [ "$4" != "none" ]; then echo "$4" > docs/adr/.next-id; fi
    echo base > README.md; touch docs/adr/.gitkeep
    if [ -n "${6:-}" ]; then write_adr "$R" "$6" old "${6#0}"; fi
    git add -A && git commit -q -m base
    git checkout -q -b feat
    write_adr "$R" "$2" feat-a "$5"
    printf 'See ADR-%s for the reason.\nLink: docs/adr/%s-feat-a.md\n' "$2" "$2" > note.md
    git add -A && git commit -q -m feat
    git checkout -q main
    write_adr "$R" "$3" base-b "$5"
    git add -A && git commit -q -m main
    git checkout -q feat
    git merge -q -m merge main >/dev/null 2>&1
  )
}

run_module() {
  OUT="$(cd "$R" && node --input-type=module -e "import { renumberCollisions } from '$MODULE'; console.log(JSON.stringify(renumberCollisions({ root: process.cwd() })));" 2>&1)"
  CODE=$?
}

# ---------------------------------------------------------------- AC-1: a seven-digit collision
make_world seven 0000003 0000003 0000004 3
run_module
assert_equals "0" "$CODE" "the module runs ($OUT)"
assert_contains '"kind":"adr","from":"0000003","to":"0000004"' "$OUT" "REQ-001 AC-1: the module reports the seven-digit change"
assert_equals "yes" "$([ -f "$R/docs/adr/0000003-base-b.md" ] && echo yes)" "REQ-001 AC-1: the base ADR keeps 0000003"
assert_equals "yes" "$([ -f "$R/docs/adr/0000004-feat-a.md" ] && echo yes)" "REQ-001 AC-1: the PR ADR becomes 0000004"
assert_equals "" "$([ -f "$R/docs/adr/0000003-feat-a.md" ] && echo yes)" "REQ-001 AC-1: the old file name is gone"
assert_contains "# ADR-0000004 - Title feat-a" "$(cat "$R/docs/adr/0000004-feat-a.md")" "REQ-001 AC-1: the heading holds 0000004"
assert_contains 'title: "ADR 4: Title feat-a"' "$(cat "$R/docs/adr/0000004-feat-a.md")" "REQ-001 AC-1: the title holds 4"
assert_contains "See ADR-0000004 for" "$(cat "$R/note.md")" "REQ-001 AC-1: a changed file cites the new number"
assert_contains "docs/adr/0000004-feat-a.md" "$(cat "$R/note.md")" "REQ-001 AC-1: a changed file links the new file"
assert_equals "0000005" "$(cat "$R/docs/adr/.next-id")" "REQ-001 AC-1: the counter holds 0000005"

# ---------------------------------------------------------------- AC-1: a padded title keeps its form
make_world padded 0000003 0000003 0000004 0000003
run_module
assert_contains 'title: "ADR 0000004: Title feat-a"' "$(cat "$R/docs/adr/0000004-feat-a.md")" "REQ-001 AC-1: a padded title holds the padded new number"

# ---------------------------------------------------------------- AC-2: no counter file
make_world nocounter 0000003 0000003 none 3
run_module
assert_equals "0" "$CODE" "REQ-001 AC-2: the module runs with no counter ($OUT)"
assert_equals "yes" "$([ -f "$R/docs/adr/0000004-feat-a.md" ] && echo yes)" "REQ-001 AC-2: the new id has seven digits"
assert_equals "0000005" "$(cat "$R/docs/adr/.next-id")" "REQ-001 AC-2: the counter file holds a seven-digit number"

# ---------------------------------------------------------------- AC-2: a six-digit id keeps six digits
make_world six 000003 000003 none 3
run_module
assert_equals "yes" "$([ -f "$R/docs/adr/000004-feat-a.md" ] && echo yes)" "REQ-001 AC-2: a six-digit id stays six digits"

# ---------------------------------------------------------------- mixed widths: the next id follows the highest number
make_world mixed 0000003 0000003 none 3 0301
run_module
assert_equals "yes" "$([ -f "$R/docs/adr/0000302-feat-a.md" ] && echo yes)" "a mixed tree gives the next number above the highest, at the old width"

print_summary
