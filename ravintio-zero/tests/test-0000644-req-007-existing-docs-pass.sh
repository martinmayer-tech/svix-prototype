#!/usr/bin/env bash
# 0000644 req-007: every doc of this repo passes its manifest.
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
PACK="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO="$(repo_root)"

echo "=== REQ-007 AC-1: the whole repo passes with no warning ==="
assert_equals "yes" "$([ -f "$REPO/docs/manifest/manifest.schema.json" ] && echo yes || echo no)" "the rules are on"
OUT="$(node "$PACK/scripts/docs-check.mjs" check --root "$REPO" 2>&1)"
assert_exit_zero $? "the check passes"
assert_not_contains "warning" "$OUT" "no doc stays in starter mode"

echo "=== REQ-007 AC-2: no living doc holds a stamp ==="
STAMPED="$(grep -l '^Last updated:' "$REPO"/docs/*.md 2>/dev/null)"
assert_equals "" "$STAMPED" "no doc holds a Last updated line"

echo "=== REQ-007 AC-3: a hook change triggers the architecture overview ==="
OUT="$(node -e '
  const [rules, file] = process.argv.slice(1);
  const fs = require("node:fs");
  import(rules).then((r) => {
    const m = r.parseManifest(fs.readFileSync(file, "utf8")).value;
    console.log(m.update_when.some((g) => r.globToRegex(g).test("src/ravintio-zero/hooks/enforcement/gate-write.mjs")));
  });
' "$PACK/hooks/enforcement/docs-rules.mjs" "$REPO/docs/manifest/architecture-overview.md.yml")"
assert_equals "true" "$OUT" "its update_when names the hooks"

print_summary
