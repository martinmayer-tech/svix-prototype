// Shared fixture for the governed docs suites (0000644).
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const PACK = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const CHECK = join(PACK, "scripts", "docs-check.mjs");
let passed = 0;
let failed = 0;
const made = [];

export function ok(cond, label, detail = "") {
  if (cond) {
    passed++;
    if (process.env.RAVINTIO_TEST_QUIET !== "1") console.log(`  PASS: ${label}`);
  } else {
    failed++;
    console.log(`  FAIL: ${label}${detail ? `\n        ${detail}` : ""}`);
  }
}

export function put(root, rel, text) {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
}

export function manifest(doc, { sections = ["Alpha", "Beta"], words = 500, items = 10, type = "reference", updateWhen = [], mode } = {}) {
  const list = (key, xs) => (xs.length ? `${key}:\n${xs.map((x) => `  - "${x}"\n`).join("")}` : `${key}: []\n`);
  return `doc: ${doc}\ntype: ${type}\nscope: This doc covers the fixture.\n` +
    list("out_of_scope", ["History belongs in plan/."]) + list("sections", sections) +
    `limits:\n  words: ${words}\n  list_items: ${items}\nowner: ravintio-ship\n` +
    list("update_when", updateWhen) + (mode ? `mode: ${mode}\n` : "");
}

function scratch(prefix) {
  const root = mkdtempSync(join(tmpdir(), prefix));
  made.push(root);
  return root;
}

/** An enabled repo. `docs` maps a doc path to { text, ...manifest options }. */
export function repo(docs = {}) {
  const root = scratch("docs-check-");
  put(root, "docs/manifest/manifest.schema.json", "{}\n");
  const rows = [];
  for (const [rel, d] of Object.entries(docs)) {
    put(root, rel, d.text);
    put(root, `docs/manifest/${rel.slice(5)}.yml`, manifest(rel, d));
    rows.push(`- \`${rel}\``);
  }
  put(root, "docs/manifest/README.md", `# Manifests\n\n${rows.join("\n")}\n`);
  return root;
}

export const bare = () => scratch("docs-bare-");

export function git(root, ...args) {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...args], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git ${args.join(" ")}: ${r.stderr}`);
  return r.stdout.trim();
}

export function check(root, ...args) {
  const r = spawnSync("node", [CHECK, ...args, "--root", root], { encoding: "utf8" });
  return { code: r.status, out: `${r.stdout}${r.stderr}` };
}

export function finish() {
  for (const d of made) rmSync(d, { recursive: true, force: true });
  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}
