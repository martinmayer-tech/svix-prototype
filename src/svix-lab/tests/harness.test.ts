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

test("REQ-001 (0000010): capture records raw deliveries and answers with the chosen status", async (t) => {
  const { capture } = await import("../src/harness.ts");
  const c = await capture(t, 202);
  assert.match(c.url, /^http:\/\/host\.docker\.internal:\d+\/hook$/);
  const local = c.url.replace("host.docker.internal", "127.0.0.1");
  const res = await fetch(local, { method: "POST", headers: { "content-type": "application/json", "x-lab": "1" }, body: '{ "a" : 1 }' });
  assert.equal(res.status, 202);
  const [got] = await c.waitFor(1);
  assert.equal(got.body, '{ "a" : 1 }');
  assert.equal(got.headers["x-lab"], "1");
  c.status = 500;
  assert.equal((await fetch(local, { method: "POST", body: "x" })).status, 500);
  assert.equal((await c.waitFor(2)).length, 2);
  await assert.rejects(c.waitFor(3, 200), /1 more|timed out/);
});

test("REQ-001 (0000011): capture answers by a plan of statuses, delays, and redirects", async (t) => {
  const { capture } = await import("../src/harness.ts");
  const c = await capture(t, (i) => [500, { status: 301, location: "/elsewhere" }, { status: 200, delayMs: 300 }][i] ?? 204);
  const local = c.url.replace("host.docker.internal", "127.0.0.1");
  assert.equal((await fetch(local, { method: "POST" })).status, 500);
  const moved = await fetch(local, { method: "POST", redirect: "manual" });
  assert.deepEqual([moved.status, moved.headers.get("location")], [301, "/elsewhere"]);
  const start = Date.now();
  assert.equal((await fetch(local, { method: "POST" })).status, 200);
  assert.ok(Date.now() - start >= 280, "the delay holds the answer");
  assert.equal((await fetch(local, { method: "POST" })).status, 204);
});
