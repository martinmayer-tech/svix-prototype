// req-001-wall-clock-seconds and req-002-marker-timing: phase blocks record
// seconds, and a GREEN never shares a second with its RED (feature 0000032).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { PACK, runScript } from "./helpers.mjs";

const temp = () => mkdtempSync(join(tmpdir(), "log-fidelity-"));

// A five-phase log. Each block starts on the minute and lasts 20 seconds.
function log({ seconds = true, p2Seconds = "20" } = {}) {
  const block = (n, name) => {
    const s = `2026-12-06T04:0${n}:00Z`;
    const e = `2026-12-06T04:0${n}:20Z`;
    const sec = seconds ? `| Wall clock (s) | \`${n === 2 ? p2Seconds : "20"}\` |\n` : "";
    return `### P${n}: ${name}\n\n| Field | Value |\n|-------|-------|\n| Start | \`${s}\` |\n| End | \`${e}\` |\n| Wall clock | \`0\` |\n${sec}| Notes | \`none\` |\n- Complete: P${n} (${e})\n\n`;
  };
  const names = ["Discovery", "Plan", "Implement", "Validate and Accept", "Ship"];
  return `# Build Log - x\n\n## Header\n\n| Field | Value |\n|-------|-------|\n| Pipeline start | \`2026-12-06T04:00:00Z\` |\n\n---\n\n## Phase Log\n\n` +
    names.map((name, n) => block(n, name)).join("") +
    `---\n\n## Summary\n\n| Metric | Value |\n|--------|-------|\n| Total wall clock | \`4\` |\n${seconds ? "| Total wall clock (s) | `260` |\n" : ""}`;
}

function check(text) {
  const dir = temp();
  writeFileSync(join(dir, "build-log.md"), text);
  return runScript("scripts/build-log-check.mjs", [join(dir, "build-log.md")]);
}

test("req-001-wall-clock-seconds: the template has the seconds rows", () => {
  const t = readFileSync(join(PACK, "templates/build-log.template.md"), "utf8");
  assert.equal(t.match(/^\| Wall clock \(s\) \| `\{\{whole seconds from Start to End\}\}` \|$/gm)?.length, 2);
  assert.match(t, /\| Total wall clock \(s\) \|/);
});

test("req-001-wall-clock-seconds: the check passes exact seconds and fails any other value", () => {
  assert.equal(check(log()).status, 0, check(log()).stdout);
  const off = check(log({ p2Seconds: "25" }));
  assert.notEqual(off.status, 0);
  assert.match(off.stdout + off.stderr, /P2: Wall clock \(s\) 25 differs from the 20 seconds between Start and End/);
  assert.notEqual(check(log({ p2Seconds: "20.5" })).status, 0);
  assert.equal(check(log({ seconds: false })).status, 0, "a log with no seconds row passes");
});

test("req-001-wall-clock-seconds: the close script sets the P4 and total seconds", () => {
  const dir = temp();
  const file = join(dir, "build-log.md");
  writeFileSync(file, log());
  const r = runScript("scripts/build-log-close.mjs", [file, "--end", "2026-12-06T04:06:05Z"]);
  assert.equal(r.status, 0, r.stderr);
  const t = readFileSync(file, "utf8");
  const p4 = t.slice(t.indexOf("### P4:"), t.indexOf("## Summary"));
  assert.match(p4, /\| Wall clock \(s\) \| `125` \|/);
  assert.match(p4, /\| Wall clock \| `2` \|/);
  assert.match(t, /\| Total wall clock \(s\) \| `365` \|/);
  assert.match(t, /\| Total wall clock \| `6` \|/);
});
