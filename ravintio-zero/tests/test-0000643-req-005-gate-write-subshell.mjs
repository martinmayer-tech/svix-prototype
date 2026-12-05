import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { GATE_WRITE, check, makeProject, finish } from "./helpers/gate-write-harness.mjs";

function bash(cwd, command) {
  const r = spawnSync("node", [GATE_WRITE], {
    input: JSON.stringify({ cwd, tool_name: "Bash", tool_input: { command } }),
    encoding: "utf8",
  });
  return { status: r.status ?? 1, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}

function repoRoot() {
  let dir = dirname(fileURLToPath(import.meta.url));
  for (let k = 0; k < 6; k++) {
    if (existsSync(join(dir, "docs", "adr", "0372-gate-write-root-file-and-cd.md"))) return dir;
    dir = resolve(dir, "..");
  }
  return null;
}

// A project whose design lists the given entries.
function projectListing(...entries) {
  const dir = makeProject({ sentinel: true });
  writeFileSync(join(dir, "plan", "current", "design.md"),
    `## Component Paths\n${entries.map((e) => `- ${e}`).join("\n")}\n\n## Scope\n- In: test\n`);
  return dir;
}

console.log("\n=== REQ-005: gate-write restores the folder when a subshell closes ===");

// The design lists src/comp and no root file.
const dsg = makeProject({ design: true, sentinel: true });

check(2, bash(dsg, "(cd src/comp); echo x > a.txt").status, "AC-1 req-005 a subshell cd does not leak, exit 2");
check(0, bash(dsg, "cd src/comp && echo x > a.txt").status, "AC-2 req-005 a cd in the same shell still counts, exit 0");

const ac3 = bash(dsg, "(cd src/comp && echo x > a.txt); echo y > b.txt");
check(2, ac3.status, "AC-3 req-005 a write after the subshell closes is checked at the root, exit 2");
check(true, ac3.out.includes("'b.txt'") && !ac3.out.includes("a.txt"), "AC-3 req-005 the block names b.txt and not a.txt");
check(0, bash(dsg, "(cd src/comp && echo x > a.txt)").status, "AC-3 req-005 a write inside the subshell resolves in the folder, exit 0");

check(2, bash(dsg, "$(cd src/comp; echo x); echo y > b.txt").status, "req-005 a command substitution restores the folder, exit 2");
check(2, bash(dsg, "(cd src; (cd comp); echo x > a.txt)").status, "req-005 a nested subshell restores to its parent folder, exit 2");
check(0, bash(dsg, "(cd src; (cd comp); cd comp; echo x > a.txt)").status, "req-005 a cd after the nested subshell still counts, exit 0");
check(0, bash(dsg, "cd src/comp; ) ; echo x > a.txt").status, "req-005 a close with no open leaves the folder unchanged, exit 0");
check(0, bash(dsg, "cd src/comp; { echo x > a.txt; }").status, "req-005 a brace group keeps the folder, exit 0");
check(2, bash(dsg, "(cd src/comp; echo x) > out.txt").status, "S-002 a redirect after the close blocks when the outer folder is not in the design, exit 2");
check(2, bash(dsg, "(cd src; echo x) > out.txt").status, "req-005 a redirect after the close keeps its block from the inner folder, exit 2");
const both = projectListing("src/comp", "out.txt");
check(0, bash(both, "(cd src/comp; echo x) > out.txt").status, "S-002 a redirect after the close passes when both folders are in the design, exit 0");
check(2, bash(dsg, "(cd src/comp; echo x) 2> out.txt").status, "S-002 a redirect with an fd prefix after the close checks both folders, exit 2");

const planDsg = projectListing("plan/");
check(2, bash(planDsg, "(cd plan; true) > a.txt").status, "S-002 (cd plan; true) > a.txt checks the outer folder, exit 2");
check(2, bash(dsg, "echo $(cd src/comp; pwd) > a.txt").status, "S-002 a command substitution followed by a redirect checks the outer folder, exit 2");
check(0, bash(both, "echo $(cd src/comp; pwd) > out.txt").status, "S-002 a command substitution redirect passes when both folders are in the design, exit 0");

check(2, bash(dsg, "(cd plan; case a in a) cd ..;; esac; echo x > a.txt)").status, "S-001 a case pattern close does not pop the folder, exit 2");
check(0, bash(planDsg, "(cd plan; case a in a) echo y;; esac; echo x > a.txt)").status, "S-001 a case in a subshell keeps the folder, exit 0");
check(2, bash(dsg, "cd plan; case a in a) cd ..;; esac; echo x > a.txt").status, "S-001 a case outside a subshell keeps the old result, exit 2");
check(2, bash(dsg, "(cd plan; if true; then case a in a) cd ..;; esac; fi; echo x > a.txt)").status, "S-001 a case after then does not pop the folder, exit 2");
check(2, bash(dsg, "(cd src/comp; case a in a) echo y;; esac); echo x > a.txt").status, "S-001 the close after esac restores the folder, exit 2");
check(2, bash(dsg, "(cd plan; case a in a) case b in b) cd ..;; esac;; esac; echo x > a.txt)").status, "S-001 a nested case does not pop the folder, exit 2");

// AC-4: the subshell rule never allows a command that the folder tracking without it blocks (F-06 to F-08).
for (const [label, command] of [
  ["esac as a second pattern", "cd plan; (cd ..; case z in y|esac) true;; esac; echo x > a.txt)"],
  ["esac as a bracketed pattern", "cd plan; (cd ..; case z in (esac) true;; esac; echo x > a.txt)"],
  ["a ) inside a parameter expansion", "cd plan; (cd ..; v=x; echo ${v#*)}; echo x > a.txt)"],
  ["a ) inside a substitution pattern", "cd plan; (cd ..; v=x; echo ${v/)/}; echo x > a.txt)"],
  ["a ) inside an expansion in a command substitution", "cd plan; echo $(cd ..; v=x; echo ${v%)}; echo x > a.txt)"],
  ["a case after time -p", "cd plan; (cd ..; time -p case a in a) true;; esac; echo x > a.txt)"],
]) check(2, bash(planDsg, command).status, `AC-4 req-005 ${label} still blocks, exit 2`);
check(2, bash(dsg, "(cd other); echo x > src/comp/a.txt").status, "AC-4 req-005 a command that blocked without the restore still blocks, exit 2");

const root = repoRoot();
const hook = readFileSync(GATE_WRITE, "utf8");
const adr = root ? readFileSync(join(root, "docs", "adr", "0372-gate-write-root-file-and-cd.md"), "utf8") : "";
const limit = /known limit/i;
const hookLimit = hook.split(/(?<=\.)\s/).some((s) => limit.test(s) && /subshell/i.test(s));
const adrLimit = adr.split(/(?<=\.)\s/).some((s) => limit.test(s) && /subshell/i.test(s));
check(true, root !== null, "req-005 ADR-0372 is found from the test folder");
check(false, hookLimit, "req-005 gate-write.mjs no longer calls the subshell case a known limit");
check(false, adrLimit, "req-005 ADR-0372 no longer calls the subshell case a known limit");
const braceLimit = (t) => t.split(/(?<=\.)\s/).some((x) => limit.test(x) && /brace group/i.test(x) && /function/i.test(x));
check(true, braceLimit(hook), "S-003 gate-write.mjs names brace groups and function bodies as a known limit");
check(true, braceLimit(adr), "S-003 ADR-0372 names brace groups and function bodies as a known limit");
check(true, /case. pattern/.test(adr) && /redirect after `\)`/.test(adr), "S-001 S-002 ADR-0372 records the case and redirect rules");
check(false, /subshell[^\n]*for later commands in the hook only/.test(adr), "req-005 ADR-0372 drops the subshell negative consequence");
check(true, /subshell closes/.test(adr), "req-005 ADR-0372 says a subshell cd lasts until the subshell closes");
finish();
