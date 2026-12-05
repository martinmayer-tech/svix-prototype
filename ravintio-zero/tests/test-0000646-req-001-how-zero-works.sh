#!/usr/bin/env bash
# 0000646 req-001 and req-002: docs/how-zero-works.md stays a list of as-is facts.
set -uo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
source "$SCRIPT_DIR/helpers/assert.sh"
PACK="$(cd "$SCRIPT_DIR/.." && pwd)"
REPO="$(repo_root)"
DOC="$REPO/docs/how-zero-works.md"
MANIFEST="$REPO/docs/manifest/how-zero-works.md.yml"

# Prints the offending lines of one check, so an empty result is a pass.
probe() {
  node --input-type=module -e '
    import fs from "node:fs";
    const [doc, name] = process.argv.slice(1);
    const text = fs.existsSync(doc) ? fs.readFileSync(doc, "utf8") : "";
    const body = text.replace(/^---\n[\s\S]*?\n---\n/, "");
    const lines = body.split("\n").filter((l) => l.trim() && !l.startsWith("# "));
    const heads = lines.filter((l) => l.startsWith("#"));
    const items = lines.filter((l) => /^\d+\. /.test(l));
    const lists = body.split(/^## .*$/m).slice(1);
    const show = (a) => console.log(a.join("\n"));
    if (name === "headings") console.log(heads.join("|"));
    if (name === "other") show(lines.filter((l) => !/^(## |\d+\. )/.test(l)));
    if (name === "sentences") show(items.filter((l) => !/^\d+\. The .*\.$/.test(l) || /[.!?] +["`(]*[A-Z]/.test(l.replace(/^\d+\. /, ""))));
    if (name === "empty") show(lists.length === 2 && lists.every((l) => /^1\. /m.test(l)) ? [] : ["two lists"]);
    if (name === "phases") show(["P0", "P1", "P2", "P3", "P4"].filter((p) => !new RegExp(`\\b${p}\\b`).test(lists[0] ?? "")));
    if (name === "stages") show(["I-A", "I-B", "I-C", "I-D", "I-E"].filter((s) => !new RegExp(`\\b${s}\\b`).test(lists[1] ?? "")));
    if (name === "facts") {
      const bad = [/last updated:/i, /\b\d{4}-\d{2}-\d{2}\b/, /\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{4}\b/,
        /(?<![\d.])v?\d+\.\d+\.\d+/, /\b000\d{4}\b/, /\bADR[- ]?\d+/i, /\b(previously|now|new|no longer|changed|since|will)\b/i];
      show(text.split("\n").filter((l) => bad.some((re) => re.test(l))));
    }
  ' "$DOC" "$1"
}

echo "=== REQ-001 AC-1: two headings, each with one numbered list ==="
assert_equals "## A feature run|## An initiative" "$(probe headings)" "the two headings, in order"
assert_equals "" "$(probe empty)" "each heading holds a numbered list"
assert_equals "" "$(probe other)" "the doc holds nothing else"
assert_equals "" "$(probe sentences)" "each step is one sentence that starts with its actor"

echo "=== REQ-001 AC-2: phases and stages ==="
assert_equals "" "$(probe phases)" "the first list names P0 to P4"
assert_equals "" "$(probe stages)" "the second list names I-A to I-E"

echo "=== REQ-001 AC-3: as-is facts only ==="
assert_equals "yes" "$([ -f "$DOC" ] && echo yes || echo no)" "the doc exists"
assert_equals "" "$(probe facts)" "no date, version, id, stamp, or change word"

echo "=== REQ-002 AC-1: the doc passes its manifest ==="
OUT="$(node "$PACK/scripts/docs-check.mjs" check --root "$REPO" --files docs/how-zero-works.md 2>&1)"
assert_exit_zero $? "the check passes"
assert_contains "ok (1 files)" "$OUT" "the check reads the doc"
assert_not_contains "warning" "$OUT" "the manifest is not a starter"

# Reads the manifest with the shared rules, then prints one answer.
manifest() {
  node --input-type=module -e '
    import fs from "node:fs";
    import { pathToFileURL } from "node:url";
    const [rules, file, name] = process.argv.slice(1);
    const r = await import(pathToFileURL(rules));
    const m = r.parseManifest(fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "").value;
    if (name === "shape") console.log([m.type, m.sections?.join("|"), m.limits?.words > 0, m.limits?.list_items > 0].join(","));
    if (name === "missed") {
      const sources = ["ravintio-orchestrator/SKILL.md", "ravintio-orchestrator/references/orchestrator-p0-gate.md",
        "ravintio-plan/SKILL.md", "ravintio-implement/SKILL.md", "ravintio-validate-and-accept/SKILL.md",
        "ravintio-ship/SKILL.md", "ravintio-initiative/SKILL.md"].map((s) => `src/ravintio-zero/skills/${s}`)
        .concat("src/ravintio-zero/standards/roadmap-standards.md");
      console.log(sources.filter((s) => !(m.update_when ?? []).some((g) => r.globToRegex(g).test(s))).join("\n"));
    }
  ' "$PACK/hooks/enforcement/docs-rules.mjs" "$MANIFEST" "$1"
}

echo "=== REQ-002 AC-2: type, headings, and limits ==="
assert_equals "reference,A feature run|An initiative,true,true" "$(manifest shape)" "the manifest fixes the shape"

echo "=== REQ-002 AC-3: every flow source triggers an update ==="
assert_equals "" "$(manifest missed)" "each source matches a glob"

print_summary
