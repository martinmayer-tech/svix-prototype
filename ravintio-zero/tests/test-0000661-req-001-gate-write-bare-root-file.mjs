import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { check, makeProject, run, finish } from "./helpers/gate-write-harness.mjs";

console.log("\n=== REQ-001: gate-write accepts a bare root filename ===");

function withDesign(paths) {
  const p = makeProject();
  writeFileSync(
    join(p, "plan", "current", "design.md"),
    `## Component Paths\n${paths.map((x) => `- ${x}`).join("\n")}\n\n## Scope\n- In: test\n`,
  );
  return p;
}

const root = withDesign(["product.yml", "src/comp"]);
check(0, run(root, "product.yml"), "AC-1 req-001 write to a listed root file exits 0");
check(0, run(root, join(root, "product.yml")), "AC-1 req-001 absolute path to the listed root file exits 0");
check(2, run(root, "other.yml"), "AC-2 req-001 write to an unlisted root file exits 2");
check(2, run(root, "sub/product.yml"), "AC-3 req-001 same name in a subfolder exits 2");
check(0, run(root, "src/comp/x.js"), "req-001 a folder entry still matches");

const table = withDesign([]);
writeFileSync(
  join(table, "plan", "current", "design.md"),
  "## Component Paths\n| Path |\n|---|\n| `product.yml` |\n| `src/comp/` |\n\n## Scope\n- In: test\n",
);
check(0, run(table, "product.yml"), "req-001 a table row with a bare root file exits 0");
check(2, run(table, "Path"), "req-001 a table header word is not an entry");
check(2, run(table, "In:"), "req-001 a scope label is not an entry");
finish();
