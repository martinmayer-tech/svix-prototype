#!/usr/bin/env bash
# Tests for feature 0000636-ship-literal-add-paths, req-001:
# the ship archive rule says to write each git add path as a literal,
# names the guard that blocks a variable, and keeps its base text.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== AC-1: the archive rule names literal paths and the guard ==="
assert_rule shp-archive-git-add "literal" "shell variable" "block-forced-add"

echo ""
echo "=== AC-2: the archive rule keeps its base text ==="
assert_rule shp-archive-git-add "the archive" "the deletions" "the link updates" "Untracked artifacts" "git status --porcelain"

print_summary
