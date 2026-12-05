#!/usr/bin/env bash
# 0000644 req-005: setup, pre-commit, and CI carry the docs check to a consumer.
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
PACK="$(cd "$SCRIPT_DIR/.." && pwd)"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
WS="$TMP/consumer"
mkdir -p "$WS/docs"
cp -R "$PACK" "$WS/ravintio-zero"
rm -rf "$WS/ravintio-zero/tests"
printf '# Guide\n\n## Use\n\nThis was previously changed.\n' > "$WS/docs/guide.md"
git -C "$WS" init -q
git -C "$WS" config user.name t
git -C "$WS" config user.email t@example.com
git -C "$WS" add ravintio-zero docs
git -C "$WS" commit -qm base

echo "=== REQ-005 AC-1: setup writes starter manifests ==="
(cd "$WS" && bash ravintio-zero/setup.sh claude-code >"$TMP/setup.log" 2>&1)
assert_exit_zero $? "setup runs"
assert_equals "yes" "$([ -f "$WS/docs/manifest/manifest.schema.json" ] && echo yes || echo no)" "the schema exists"
assert_equals "yes" "$([ -f "$WS/docs/manifest/guide.md.yml" ] && echo yes || echo no)" "the existing doc has a manifest"
assert_equals "yes" "$([ -f "$WS/docs/manifest/adr.yml" ] && echo yes || echo no)" "the ADR manifest exists"
(cd "$WS" && node ravintio-zero/scripts/docs-check.mjs check >"$TMP/check.log" 2>&1)
assert_exit_zero $? "the check passes on starter docs"

echo "=== REQ-005 AC-3: the pre-commit hook fails a breach ==="
sed -i.bak '/^mode: starter$/d' "$WS/docs/manifest/guide.md.yml" && rm "$WS/docs/manifest/guide.md.yml.bak"
git -C "$WS" add docs/guide.md docs/manifest
OUT="$(cd "$WS" && bash ravintio-zero/hooks/pre-commit 2>&1)"
assert_equals "1" "$?" "the hook exits 1"
assert_contains "docs/guide.md:5 change-word" "$OUT" "the hook prints the breach line"

echo "=== REQ-005 AC-3: CI and PowerShell setup run the check ==="
assert_contains "node ravintio-zero/scripts/docs-check.mjs check" "$(cat "$PACK/hooks/ravintio.yml")" "the workflow template runs the check"
assert_contains "docs-check.mjs') init --root" "$(cat "$PACK/setup.ps1")" "setup.ps1 runs init"
REPO="$(repo_root)"
if [ -f "$REPO/.github/workflows/ravintio.yml" ]; then
  assert_contains "node src/ravintio-zero/scripts/docs-check.mjs check" "$(cat "$REPO/.github/workflows/ravintio.yml")" "this repo's workflow runs the check"
fi

print_summary
