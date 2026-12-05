import { spawnSync } from "node:child_process";
import { GATE_WRITE, check, makeProject, finish } from "./helpers/gate-write-harness.mjs";

function bash(cwd, command) {
  const r = spawnSync("node", [GATE_WRITE], {
    input: JSON.stringify({ cwd, tool_name: "Bash", tool_input: { command } }),
    encoding: "utf8",
  });
  return r.status ?? 1;
}

console.log("\n=== REQ-002: gate-write resolves a target after cd ===");

const dsg = makeProject({ design: true, sentinel: true });

check(0, bash(dsg, "cd src/comp && cat > a.txt"), "AC-1 req-002 target after cd into a listed folder exits 0");
check(2, bash(dsg, "cd src && cat > a.txt"), "AC-2 req-002 target after cd into an unlisted folder exits 2");
check(0, bash(dsg, 'cd "$D" && cat > a.txt'), "AC-3 req-002 target after cd with an expansion exits 0");
check(0, bash(dsg, "cd && cat > a.txt"), "req-002 target after a bare cd exits 0");
check(0, bash(dsg, "cd - && cat > a.txt"), "req-002 target after cd - exits 0");
check(2, bash(dsg, "cat > a.txt"), "req-002 target with no cd keeps its result, exit 2");
check(0, bash(dsg, "cd plan/current && cat > story-map.md"), "req-002 cd plan/current then a bare name exits 0");
check(0, bash(dsg, "cd src && cd comp && cat > a.txt"), "req-002 two cd commands add up to a listed folder, exit 0");
check(2, bash(dsg, "cd src/comp; cd ../.. && cat > a.txt"), "req-002 a relative cd that climbs back to the root exits 2");
check(0, bash(dsg, "cd /ravintio-outside-project && cat > a.txt"), "req-002 a cd outside the project exits 0");
check(2, bash(dsg, "cd src && echo x | tee comp2/a.txt"), "req-002 a tee target after cd resolves against it, exit 2");
finish();
