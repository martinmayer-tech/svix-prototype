// REQ-001 lab harness (feature 0000009). Runs offline against a fake server.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { labToken, svix, labId, DEFAULT_ORG } from "../src/harness.ts";

const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString());

test("REQ-001: labToken signs an HS256 JWT with the given claims", () => {
  const token = labToken({ sub: DEFAULT_ORG, iat: 1 }, "secret");
  const [h, c, s] = token.split(".");
  assert.deepEqual(decode(h), { alg: "HS256", typ: "JWT" });
  assert.deepEqual(decode(c), { sub: DEFAULT_ORG, iat: 1 });
  assert.equal(s, createHmac("sha256", "secret").update(`${h}.${c}`).digest("base64url"));
});

test("REQ-001: svix sends a bearer token and JSON, and parses the reply", async (t) => {
  const seen: { auth?: string; type?: string; body: string; url?: string }[] = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      seen.push({ auth: req.headers.authorization, type: req.headers["content-type"], body, url: req.url });
      if (req.url === "/api/v1/empty") { res.statusCode = 204; return res.end(); }
      res.setHeader("content-type", "application/json");
      res.statusCode = 201;
      res.end(JSON.stringify({ ok: true }));
    });
  }).listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise((r) => server.once("listening", r));
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

  const r = await svix("/app", { method: "POST", body: { name: "x" }, token: "abc", base });
  assert.equal(r.status, 201);
  assert.deepEqual(r.body, { ok: true });
  assert.deepEqual(seen[0], { auth: "Bearer abc", type: "application/json", body: '{"name":"x"}', url: "/api/v1/app" });

  const empty = await svix("/empty", { token: null, base });
  assert.equal(empty.status, 204);
  assert.equal(empty.body, undefined);
  assert.equal(seen[1].auth, undefined);
});

test("REQ-001: labId makes unique ids with a lab prefix", () => {
  const a = labId();
  assert.match(a, /^lab-[0-9a-f]{12}$/);
  assert.notEqual(a, labId());
});
