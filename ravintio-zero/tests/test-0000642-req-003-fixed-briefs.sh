#!/usr/bin/env bash
# Tests for feature 0000642 REQ-003: three fixed briefs with the required parts.
# AC-1: the briefs folder holds at least 3 briefs. AC-2: each brief has the required headings.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

BRIEFS="${EVAL_BRIEFS:-$SCRIPT_DIR/../scripts/eval-briefs}"

count=0
for f in "$BRIEFS"/*.md; do
  [ -f "$f" ] || continue
  count=$((count + 1))
done
if [ "$count" -ge 3 ]; then
  assert_equals "ok" "ok" "AC-1: the briefs folder holds $count briefs"
else
  assert_equals "at least 3" "$count" "AC-1: the briefs folder holds at least 3 briefs"
fi

for n in 01 02 03; do
  matches=("$BRIEFS"/"$n"-*.md)
  assert_equals "yes" "$([ -f "${matches[0]}" ] && echo yes || echo no)" "AC-1: a brief named $n-*.md exists"
done

for f in "$BRIEFS"/*.md; do
  [ -f "$f" ] || continue
  text="$(cat "$f")"
  name="$(basename "$f")"
  assert_contains "## Problem" "$text" "AC-2: $name has a Problem heading"
  assert_contains "## User story" "$text" "AC-2: $name has a User story heading"
  assert_contains "## Acceptance criteria" "$text" "AC-2: $name has an Acceptance criteria heading"
  criteria="$(grep -c '^- ' <<< "${text#*## Acceptance criteria}" || true)"
  if [ "$criteria" -ge 2 ]; then
    assert_equals "ok" "ok" "AC-2: $name lists $criteria criteria"
  else
    assert_equals "at least 2" "$criteria" "AC-2: $name lists at least 2 criteria"
  fi
done

print_summary
