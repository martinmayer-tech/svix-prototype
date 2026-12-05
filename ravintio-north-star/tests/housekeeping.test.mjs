// req-008-rename and req-010-housekeeping: no live old path, prose-clean setup output.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { PACK, runScript, tempDir } from "./helpers.mjs";

const ROOT = join(PACK, "..");
const OLD = "ravintio-" + "zero/";

// Lineage text in ADRs and in the run's own plan may name the old folder.
const SKIP = [/^plan\/current\//, /^plan\/_archive\//, /^plan\/changelog\//, /^docs\/adr\//];

test("req-008-rename: no tracked file names the old pack folder as a path", () => {
  const files = execFileSync("git", ["-C", ROOT, "ls-files"], { encoding: "utf8" })
    .split("\n")
    .filter((f) => f && !SKIP.some((re) => re.test(f)));
  const hits = files.filter((f) => {
    try {
      return readFileSync(join(ROOT, f), "utf8").includes(OLD);
    } catch {
      return false;
    }
  });
  assert.deepEqual(hits, []);
});

test("req-010-housekeeping: setup writes a prose-clean feature-structure.md", (t) => {
  const sh = readFileSync(join(PACK, "setup.sh"), "utf8");
  const start = sh.indexOf("cat << 'EOF' > \"$plan_dir/feature-structure.md\"");
  assert.ok(start > 0, "generator not found");
  const bodyStart = sh.indexOf("\n", start) + 1;
  const body = sh.slice(bodyStart, sh.indexOf("\nEOF\n", bodyStart) + 1);
  const dir = tempDir(t);
  mkdirSync(join(dir, "plan"), { recursive: true });
  writeFileSync(join(dir, "plan", "feature-structure.md"), body);
  const r = runScript("scripts/prose-check.mjs", ["check", "--root", dir, "--files", "plan/feature-structure.md", "--baseline", join(dir, "none.json")]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("req-009-pack-tests: baseline-command prints the pack suite command", () => {
  const r = runScript("scripts/baseline-command.mjs", [], { cwd: ROOT });
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), "node --test 'ravintio-north-star/tests/*.test.mjs'");
});

test("req-010-housekeeping: product template describes the no-suite result", () => {
  const t = readFileSync(join(PACK, "templates/product.template.yml"), "utf8");
  assert.doesNotMatch(t, /they run the pack suite/);
  assert.match(t, /baseline-command\.mjs exits 3/);
});
