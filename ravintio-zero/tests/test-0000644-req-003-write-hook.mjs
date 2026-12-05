// 0000644 req-003: gate-write refuses a write to a doc that has no manifest.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { check, makeProject, run, finish, GATE_WRITE } from "./helpers/gate-write-harness.mjs";

console.log("\n=== REQ-003: the docs write rule ===");

function put(root, rel) {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), "x\n");
}
function call(cwd, tool_input, tool_name = "Write") {
  const r = spawnSync("node", [GATE_WRITE], { input: JSON.stringify({ cwd, tool_name, tool_input }), encoding: "utf8" });
  return { code: r.status, err: r.stderr };
}

const root = makeProject();
put(root, "docs/manifest/manifest.schema.json");
put(root, "docs/manifest/a.md.yml");
put(root, "docs/manifest/adr.yml");

const refused = call(root, { file_path: "docs/Guide/New.md" });
check(2, refused.code, "AC-1 a write to a doc with no manifest exits 2");
check(true, refused.err.includes("docs/manifest/Guide/New.md.yml"), "AC-1 the message names the missing manifest");
check(2, run(root, join(root, "docs/b.md")), "an absolute path is refused too");
check(2, call(root, { command: "echo x > docs/b.md" }, "Bash").code, "AC-1 a shell redirect is refused");
check(2, call(root, { command: "cd docs && echo x | tee b.md" }, "Bash").code, "a tee after cd is refused");
check(2, run(root, "src/../docs/b.md"), "a dotted path is refused");

check(0, run(root, "docs/a.md"), "AC-2 a doc with a manifest passes");
check(0, run(root, "docs/adr/0001-x.md"), "AC-2 an ADR passes under adr.yml");
check(0, run(root, "docs/manifest/b.md.yml"), "a manifest write passes");
check(0, run(root, "plan/backlog/x.md"), "a plan write is not affected");

const noAdr = makeProject();
put(noAdr, "docs/manifest/manifest.schema.json");
check(2, run(noAdr, "docs/adr/0001-x.md"), "an ADR with no adr.yml is refused");

const off = makeProject();
check(0, run(off, "docs/x.md"), "AC-3 a repo with no schema file is not affected");

const designed = makeProject({ design: true, sentinel: true });
put(designed, "docs/manifest/manifest.schema.json");
check(2, run(designed, "docs/x.md"), "a confirmed design does not lift the rule");
check(2, run(root, "docs/Manifest/zzz.md"), "the manifest folder exemption matches case");
finish();
