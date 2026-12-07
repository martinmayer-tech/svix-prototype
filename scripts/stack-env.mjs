#!/usr/bin/env node
// Writes the local stack login to a git-ignored env file (REQ-001).
// The file holds the OpenObserve root login and the OTLP exporter settings.
// The script never prints the password or the auth header.
import { randomBytes } from "node:crypto";
import { existsSync, writeFileSync, chmodSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const at = args.indexOf("--file");
const file = at >= 0 ? resolve(args[at + 1]) : resolve(root, ".env.local");

if (existsSync(file)) {
  console.log(`stack-env: ${file} exists, kept as is`);
  process.exit(0);
}

const email = "root@example.com";
// OpenObserve needs a lower-case letter, a capital, a digit, and a symbol.
const password = `Aa1!${randomBytes(16).toString("hex")}`;
const basic = Buffer.from(`${email}:${password}`).toString("base64");
const lines = [
  `ZO_ROOT_USER_EMAIL=${email}`,
  `ZO_ROOT_USER_PASSWORD=${password}`,
  "OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:5080/api/default",
  `OTEL_EXPORTER_OTLP_HEADERS=Authorization=Basic%20${basic}`,
  "OTEL_EXPORTER_OTLP_PROTOCOL=http/json",
];
writeFileSync(file, `${lines.join("\n")}\n`, { mode: 0o600 });
chmodSync(file, 0o600);
console.log(`stack-env: wrote ${file} with mode 600`);
