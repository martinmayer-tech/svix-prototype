#!/usr/bin/env bash
# 0000637 req-001: empty-input-prompt
# The requirement template asks for one acceptance criterion on the empty input
# of each list output.
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ZERO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

echo ""
echo "=== 0000637 req-001 empty-input-prompt ==="

# AC-1: the template holds a rule that names the empty list, a list output, and one criterion
assert_rule piv-template-empty-input 'list output' 'empty list' 'one criterion' 'Given' 'Then'

print_summary
