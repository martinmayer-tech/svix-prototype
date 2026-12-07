// System test for scripts/stack-env.mjs (REQ-001, AC-1).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, "stack-env.mjs");

function run(dir) {
  return execFileSync(process.execPath, [script, "--file", join(dir, ".env.local")], { encoding: "utf8" });
}

function parse(text) {
  return Object.fromEntries(
    text.split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
  );
}

test("writes a private env file once and never prints the password", () => {
  const dir = mkdtempSync(join(tmpdir(), "stack-env-"));
  const out1 = run(dir);
  const file = join(dir, ".env.local");
  const first = readFileSync(file, "utf8");
  const env = parse(first);
  assert.equal(statSync(file).mode & 0o777, 0o600);
  assert.match(env.ZO_ROOT_USER_PASSWORD, /[a-z]/);
  assert.match(env.ZO_ROOT_USER_PASSWORD, /[A-Z]/);
  assert.match(env.ZO_ROOT_USER_PASSWORD, /[0-9]/);
  assert.match(env.ZO_ROOT_USER_PASSWORD, /[^A-Za-z0-9]/);
  assert.ok(env.ZO_ROOT_USER_PASSWORD.length >= 20);
  assert.equal(env.OTEL_EXPORTER_OTLP_ENDPOINT, "http://localhost:5080/api/default");
  const basic = Buffer.from(`${env.ZO_ROOT_USER_EMAIL}:${env.ZO_ROOT_USER_PASSWORD}`).toString("base64");
  assert.equal(env.OTEL_EXPORTER_OTLP_HEADERS, `Authorization=Basic%20${basic}`);
  assert.ok(!out1.includes(env.ZO_ROOT_USER_PASSWORD));
  assert.ok(!out1.includes(basic));
  const out2 = run(dir);
  assert.equal(readFileSync(file, "utf8"), first);
  assert.ok(!out2.includes(env.ZO_ROOT_USER_PASSWORD));
});

test("git ignores the env file", () => {
  const root = resolve(here, "..");
  // CI checks out as another user. The flag trusts this repo for the one command.
  const out = execFileSync("git", ["-c", `safe.directory=${root}`, "check-ignore", ".env.local"], { cwd: root, encoding: "utf8" });
  assert.equal(out.trim(), ".env.local");
});
