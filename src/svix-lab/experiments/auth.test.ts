// Svix auth token experiments (feature 0000009, REQ-003). Needs `npm run stack:up`.
// The tests sign lab tokens in memory and never print one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { svix, svixCli, labToken, tempApp, now, DEFAULT_ORG } from "../src/harness.ts";

const OTHER_ORG = "org_2ZZZZZZZZZZZZZZZZZZZZZZZZZZ";
const list = (token: string | null) => svix("/app?limit=1", { token });
const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString());

test("E-003: a missing or wrong token gets 401 authentication_failed", async () => {
  for (const token of [null, "not-a-jwt"]) {
    const r = await list(token);
    assert.equal(r.status, 401);
    assert.deepEqual(r.body, { code: "authentication_failed", detail: "Invalid token" });
  }
});

test("E-004: sub names the org, and another org sees none of its apps", async (t) => {
  const app = await tempApp(t);
  const other = labToken({ iat: now(), sub: OTHER_ORG });
  assert.equal((await svix(`/app/${app.id}`)).status, 200);
  assert.equal((await svix(`/app/${app.id}`, { token: other })).status, 404);
  assert.equal((await svix(`/app/${app.uid}`, { token: other })).status, 404);
  const mine = await tempApp(t, { uid: app.uid }, other);
  assert.notEqual(mine.id, app.id, "the same uid lives apart in each org");
});

test("E-005: a sub that is not an org id gets 400 bad_token, and no sub gets 401", async () => {
  const bad = await list(labToken({ iat: now(), sub: "not-an-org" }));
  assert.equal(bad.status, 400);
  assert.equal(bad.body.code, "bad_token");
  const none = await list(labToken({ iat: now() }));
  assert.equal(none.status, 401);
  assert.equal(none.body.detail, "Invalid token (missing `sub`).");
});

test("E-006: alg none and a wrong secret get 401", async () => {
  const claims = { iat: now(), sub: DEFAULT_ORG };
  const unsigned = labToken(claims, "x", { alg: "none", typ: "JWT" }).split(".").slice(0, 2).join(".") + ".";
  assert.equal((await list(unsigned)).status, 401);
  assert.equal((await list(labToken(claims, "wrong-secret"))).status, 401);
});

test("E-007: the server allows 900 s of leeway on exp, nbf, and iat", async () => {
  const t0 = now();
  const status = async (claims: Record<string, number>) => (await list(labToken({ sub: DEFAULT_ORG, iat: t0, ...claims }))).status;
  assert.equal(await status({ exp: t0 - 840 }), 200);
  assert.equal(await status({ exp: t0 - 960 }), 401);
  assert.equal(await status({ nbf: t0 + 840 }), 200);
  assert.equal(await status({ nbf: t0 + 960 }), 401);
  assert.equal(await status({ iat: t0 + 840 }), 200);
  assert.equal(await status({ iat: t0 + 960 }), 401);
});

test("E-008: the server ignores iss, and a token with no exp works", async () => {
  assert.equal((await list(labToken({ iat: now(), sub: DEFAULT_ORG, iss: "someone-else" }))).status, 200);
  assert.equal((await list(labToken({ sub: DEFAULT_ORG }))).status, 200);
});

test("E-009: svix-server jwt generate makes a default-org token valid for 3650 days", async () => {
  const out = svixCli(["jwt", "generate"]);
  const token = out.match(/eyJ[\w-]+\.[\w-]+\.[\w-]+/)?.[0];
  assert.ok(token, "the command prints a token");
  const claims = decode(token.split(".")[1]);
  assert.equal(claims.sub, DEFAULT_ORG);
  assert.equal(claims.iss, "svix-server");
  assert.equal(claims.exp - claims.iat, 3650 * 24 * 3600);
  assert.equal((await list(token)).status, 200);
});
