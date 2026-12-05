#!/usr/bin/env bash
# Tests for feature 0000639-grep-q-pipefail-check, req-001: style guard.
#
# `grep -q` exits at its first match. Under `set -o pipefail`, the writer in
# `printf ... | grep -q ...` can then end on SIGPIPE, and the pipeline reports
# failure. No suite that sets pipefail may pipe into grep with a quiet option.
# Send the output of grep to /dev/null instead, so grep reads all its input.
# A reviewed row in REVIEWED lists a hit that stays, with a reason.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
SELF="$(basename "$0")"

# One row per reviewed hit: {path under tests/} ::: {trimmed line} ::: {reason}.
REVIEWED=''

# Prints "path:line: text" for each hit in a suite that sets pipefail.
# $1 is the tests folder and $2 the reviewed rows. A reviewed row with no
# matching line prints "stale: {path}: {line}".
scan() {
  local dir="$1" reviewed="$2" f
  local rows
  rows="$(mktemp)"
  printf '%s' "$reviewed" > "$rows"
  while IFS= read -r f; do
    [ -n "$f" ] || continue
    awk -v name="${f#"$dir"/}" -v rows="$rows" '
      BEGIN {
        while ((getline row < rows) > 0) {
          n = split(row, part, " ::: ")
          if (n >= 3) { held[part[1] SUBSEP part[2]] = 1 }
        }
        close(rows)
      }
      { line[NR] = $0 }
      /^[ \t]*set[ \t].*pipefail/ { sets = 1 }
      END {
        if (!sets) exit
        for (i = 1; i <= NR; i++) {
          if (line[i] ~ /[|][ \t]*grep[ \t]+(-[^ \t]+[ \t]+)*(-[A-Za-z]*q[A-Za-z]*|--quiet|--silent)([ \t]|$)/) {
            text = line[i]
            sub(/^[ \t]+/, "", text)
            sub(/[ \t]+$/, "", text)
            if (!((name SUBSEP text) in held)) print name ":" i ": " text
            else used[name SUBSEP text] = 1
          }
        }
        for (k in held) if (!(k in used)) { split(k, p, SUBSEP); print "stale: " p[1] ": " p[2] }
      }' "$f"
  done <<< "$(find "$dir" -name '*.sh' ! -name "$SELF" | LC_ALL=C sort)"
  rm -f "$rows"
}

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

echo "=== req-001 AC-1: a pipe into grep -q under pipefail is a hit ==="
mkdir -p "$TMP/bad"
printf 'set -uo pipefail\nprintf x | grep -q x\nprintf x | grep -qF x\nprintf x | grep -Eq x\nprintf x | grep -q -- x\nprintf x | grep -i --quiet x\n' > "$TMP/bad/bad.sh"
assert_equals "bad.sh:2 bad.sh:3 bad.sh:4 bad.sh:5 bad.sh:6" \
  "$(scan "$TMP/bad" '' | cut -d: -f1,2 | tr '\n' ' ' | sed 's/ $//')" \
  "each quiet option form is listed with its line"

echo "=== req-001 AC-2: safe forms are not hits ==="
mkdir -p "$TMP/good"
printf 'set -uo pipefail\ngrep -q x file\nprintf x | grep x >/dev/null\nprintf x | grep -c x\n' > "$TMP/good/good.sh"
printf 'printf x | grep -q x\n' > "$TMP/good/nopipefail.sh"
assert_equals "" "$(scan "$TMP/good" '')" "grep -q on a file, a redirect, and a suite with no pipefail are not hits"

echo "=== req-001 AC-3: a reviewed row clears a hit and a stale row fails ==="
ROW='bad.sh ::: printf x | grep -q x ::: reviewed in the test'
assert_equals "0" "$(scan "$TMP/bad" "$ROW" | grep -c 'bad.sh:2')" "a reviewed row clears its hit"
STALE='bad.sh ::: printf y | grep -q y ::: no such line'
assert_equals "1" "$(scan "$TMP/bad" "$STALE" | grep -c '^stale: bad.sh: printf y | grep -q y$')" "a row with no matching line is stale"

echo "=== req-001: the tests folder has no unreviewed hit ==="
assert_equals "" "$(scan "$SCRIPT_DIR" "$REVIEWED")" "no suite pipes into grep -q under pipefail outside the reviewed rows"

print_summary
