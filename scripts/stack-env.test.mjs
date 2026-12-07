// System test for scripts/stack-env.mjs (0000002 REQ-001, 0000003 REQ-001).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHmac } from "node:crypto";
import { mkdtempSync, readFileSync, statSync, writeFileSync } from "node:fs";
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

const secrets = (env) => [env.ZO_ROOT_USER_PASSWORD, env.SVIX_JWT_SECRET, env.SVIX_API_TOKEN, env.SVIX_DB_PASSWORD, env.O2_AUTH_HEADER,
  env.PORTAL_SESSION_SECRET, env.PORTAL_PASSWORD_PARTNER_A, env.PORTAL_PASSWORD_PARTNER_B];

test("writes a private env file once and never prints a secret", () => {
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
  assert.equal(env.O2_AUTH_HEADER, `Basic ${basic}`);
  for (const s of secrets(env)) assert.ok(s && !out1.includes(s));
  const out2 = run(dir);
  assert.equal(readFileSync(file, "utf8"), first);
  for (const s of secrets(env)) assert.ok(!out2.includes(s));
});

test("signs a Svix token that the secret verifies", () => {
  const dir = mkdtempSync(join(tmpdir(), "stack-env-"));
  run(dir);
  const env = parse(readFileSync(join(dir, ".env.local"), "utf8"));
  assert.equal(env.SVIX_SERVER_URL, "http://localhost:8071");
  assert.equal(env.KAFKA_BROKERS, "localhost:9092");
  assert.ok(env.SVIX_JWT_SECRET.length >= 32);
  assert.ok(env.SVIX_DB_PASSWORD.length >= 20);
  const [h, p, sig] = env.SVIX_API_TOKEN.split(".");
  assert.equal(createHmac("sha256", env.SVIX_JWT_SECRET).update(`${h}.${p}`).digest("base64url"), sig);
  assert.deepEqual(JSON.parse(Buffer.from(h, "base64url").toString()), { alg: "HS256", typ: "JWT" });
  const claims = JSON.parse(Buffer.from(p, "base64url").toString());
  assert.equal(claims.iss, "svix-server");
  assert.equal(claims.sub, "org_23rb8YdGqMT0qIzpgGwdXfHirMu");
  assert.ok(claims.exp > Date.now() / 1000 + 3600 * 24 * 365);
});

test("adds two portal partners with their own passwords and a session secret", () => {
  const dir = mkdtempSync(join(tmpdir(), "stack-env-"));
  run(dir);
  const env = parse(readFileSync(join(dir, ".env.local"), "utf8"));
  assert.equal(env.PORTAL_PARTNERS, "partner-a:Partner A,partner-b:Partner B");
  assert.ok(env.PORTAL_PASSWORD_PARTNER_A.length >= 16);
  assert.ok(env.PORTAL_PASSWORD_PARTNER_B.length >= 16);
  assert.notEqual(env.PORTAL_PASSWORD_PARTNER_A, env.PORTAL_PASSWORD_PARTNER_B);
  assert.ok(env.PORTAL_SESSION_SECRET.length >= 32);
});

test("adds missing keys to an older file and keeps the rest", () => {
  const dir = mkdtempSync(join(tmpdir(), "stack-env-"));
  const file = join(dir, ".env.local");
  const old = "ZO_ROOT_USER_EMAIL=root@example.com\nZO_ROOT_USER_PASSWORD=Aa1!kept\nOTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:5080/api/default\n";
  writeFileSync(file, old, { mode: 0o600 });
  const out = run(dir);
  const env = parse(readFileSync(file, "utf8"));
  assert.equal(env.ZO_ROOT_USER_PASSWORD, "Aa1!kept");
  assert.ok(env.SVIX_API_TOKEN && env.O2_AUTH_HEADER && env.OTEL_EXPORTER_OTLP_HEADERS);
  assert.equal(env.O2_AUTH_HEADER, `Basic ${Buffer.from("root@example.com:Aa1!kept").toString("base64")}`);
  assert.ok(readFileSync(file, "utf8").startsWith(old));
  assert.ok(!out.includes("Aa1!kept"));
});

test("git ignores the env file", () => {
  const root = resolve(here, "..");
  // CI checks out as another user. The flag trusts this repo for the one command.
  const out = execFileSync("git", ["-c", `safe.directory=${root}`, "check-ignore", ".env.local"], { cwd: root, encoding: "utf8" });
  assert.equal(out.trim(), ".env.local");
});
