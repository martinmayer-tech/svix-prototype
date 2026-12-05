#!/usr/bin/env bash
# Tests for feature 0000643 REQ-006: the Langfuse install guide, its link, and the standard.
# AC-1: the guide names LANGFUSE_BASE_URL, and neither LANGFUSE_HOST nor LANGFUSE_BASEURL. AC-2: the overview links the guide.
# AC-3: the standard documents the new options.

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"

STANDARD="${EVAL_STANDARD:-$SCRIPT_DIR/../standards/skill-evaluation-standards.md}"
ROOT="$(repo_root "$SCRIPT_DIR")"

guide="$(cat "$ROOT/docs/langfuse-local-install.md" 2>/dev/null || true)"
assert_contains "LANGFUSE_BASE_URL" "$guide" "AC-1: the guide names LANGFUSE_BASE_URL"
assert_not_contains "LANGFUSE_BASEURL" "$guide" "AC-1: the guide drops the version 3 variable name"
assert_contains "LANGFUSE_PUBLIC_KEY" "$guide" "AC-1: the guide names the public key variable"
assert_contains "LANGFUSE_SECRET_KEY" "$guide" "AC-1: the guide names the secret key variable"
assert_not_contains "LANGFUSE_HOST" "$guide" "AC-1: the guide never names LANGFUSE_HOST"
assert_contains "Langfuse v4" "$guide" "v4: the guide names Langfuse v4"
assert_not_contains "v3" "$guide" "v4: the guide holds no v3 claim"
assert_not_contains "LANGFUSE_MIGRATION_V4_WRITE_MODE" "$guide" "v4: the guide sets no write mode bridge"
assert_contains "| Postgres | 37354 | 5432 |" "$guide" "v4: the guide keeps the port table"

overview="$(cat "$ROOT/docs/architecture-overview.md" 2>/dev/null || true)"
assert_contains "langfuse-local-install.md" "$overview" "AC-2: the overview links the guide"

text="$(cat "$STANDARD" 2>/dev/null || true)"
for term in "--langfuse" "--skill" "--model" "--ref" "eval-compare.mjs" "results.json" "LANGFUSE_BASE_URL"; do
  assert_contains "$term" "$text" "AC-3: the standard holds $term"
done

print_summary
