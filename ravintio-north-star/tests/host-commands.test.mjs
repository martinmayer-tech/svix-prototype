// req-001-ship-pr-form and req-002-merge-guard-reads: the pack names commands
// the cloud host allows (feature 0000031).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PACK } from "./helpers.mjs";

const read = (p) => readFileSync(join(PACK, p), "utf8");

// The text from one rule marker to the next rule marker.
function rule(text, id) {
  const start = text.indexOf(`<!-- rule: ${id} -->`);
  assert.ok(start >= 0, `the text has rule ${id}`);
  const next = text.indexOf("<!-- rule:", start + 10);
  return text.slice(start, next < 0 ? undefined : next);
}

test("req-001-ship-pr-form: ship shows the REST create form before gh pr create", () => {
  const r = rule(read("skills/ravintio-ship/SKILL.md"), "rm-ship-option1-commands");
  const rest = r.indexOf("gh api repos/{owner}/{repo}/pulls --input {file}");
  const plain = r.indexOf("gh pr create");
  assert.ok(rest > 0, "the rule shows the REST create form");
  assert.ok(plain < 0 || plain > rest, "gh pr create comes after the REST form");
});

test("req-001-ship-pr-form: the attribution check names the create call, not gh pr create", () => {
  const r = rule(read("skills/ravintio-ship/SKILL.md"), "shp-pr-attribution-check");
  assert.doesNotMatch(r, /gh pr create/);
  assert.match(r, /PR create call/);
});
