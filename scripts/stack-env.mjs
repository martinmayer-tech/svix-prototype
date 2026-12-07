#!/usr/bin/env node
// Writes the local stack settings to a git-ignored env file (0000002 REQ-001, 0000003 REQ-001).
// It adds any missing key and keeps every key the file already holds.
// The script never prints a password, a secret, a token, or an auth header.
import { randomBytes, createHmac } from "node:crypto";
import { existsSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const at = args.indexOf("--file");
const file = at >= 0 ? resolve(args[at + 1]) : resolve(root, ".env.local");

const text = existsSync(file) ? readFileSync(file, "utf8") : "";
const env = Object.fromEntries(
  text.split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
);

// The default org id of a self-hosted Svix server.
const SVIX_ORG = "org_23rb8YdGqMT0qIzpgGwdXfHirMu";

function svixToken(secret) {
  const now = Math.floor(Date.now() / 1000);
  const part = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const body = `${part({ alg: "HS256", typ: "JWT" })}.${part({ iat: now, nbf: now, exp: now + 10 * 365 * 24 * 3600, iss: "svix-server", sub: SVIX_ORG })}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`;
}

// Each entry derives its value from the keys before it, so the order matters.
const defaults = [
  ["ZO_ROOT_USER_EMAIL", () => "root@example.com"],
  // OpenObserve needs a lower-case letter, a capital, a digit, and a symbol.
  ["ZO_ROOT_USER_PASSWORD", () => `Aa1!${randomBytes(16).toString("hex")}`],
  ["OTEL_EXPORTER_OTLP_ENDPOINT", () => "http://localhost:5080/api/default"],
  ["O2_AUTH_HEADER", (e) => `Basic ${Buffer.from(`${e.ZO_ROOT_USER_EMAIL}:${e.ZO_ROOT_USER_PASSWORD}`).toString("base64")}`],
  ["OTEL_EXPORTER_OTLP_HEADERS", (e) => `Authorization=${e.O2_AUTH_HEADER.replace(" ", "%20")}`],
  ["OTEL_EXPORTER_OTLP_PROTOCOL", () => "http/json"],
  ["KAFKA_BROKERS", () => "localhost:9092"],
  ["SVIX_SERVER_URL", () => "http://localhost:8071"],
  ["SVIX_DB_PASSWORD", () => randomBytes(16).toString("hex")],
  ["SVIX_JWT_SECRET", () => randomBytes(32).toString("hex")],
  ["SVIX_API_TOKEN", (e) => svixToken(e.SVIX_JWT_SECRET)],
  // The partner portal's seeded partners, their passwords, and the session key (0000005).
  ["PORTAL_PARTNERS", () => "partner-a:Partner A,partner-b:Partner B"],
  ["PORTAL_PASSWORD_PARTNER_A", () => randomBytes(12).toString("base64url")],
  ["PORTAL_PASSWORD_PARTNER_B", () => randomBytes(12).toString("base64url")],
  ["PORTAL_SESSION_SECRET", () => randomBytes(32).toString("hex")],
];

const added = [];
for (const [key, make] of defaults) {
  if (env[key] === undefined) {
    env[key] = make(env);
    added.push(key);
  }
}

if (added.length === 0) {
  console.log(`stack-env: ${file} holds every key, kept as is`);
  process.exit(0);
}
const prefix = text === "" || text.endsWith("\n") ? text : `${text}\n`;
writeFileSync(file, `${prefix}${added.map((k) => `${k}=${env[k]}`).join("\n")}\n`, { mode: 0o600 });
chmodSync(file, 0o600);
console.log(`stack-env: added ${added.join(", ")} to ${file} with mode 600`);
