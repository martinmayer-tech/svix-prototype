// Svix signature experiments (feature 0000010, REQ-002 to REQ-005). Needs `npm run stack:up`.
// Secrets, keys, and signatures stay in memory. Assertions compare booleans, so a failure prints none.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, createPublicKey, randomBytes, verify } from "node:crypto";
import { Webhook } from "svix";
import { svix, svixCli, tempApp, capture, eventType, type Delivery } from "../src/harness.ts";

const TYPE = "lab.ping";

// Makes an app with one endpoint that posts to a capture server.
async function setup(t: { after(fn: () => unknown): void }, endpoint: Record<string, unknown> = {}) {
  await eventType(TYPE);
  const app = await tempApp(t);
  const c = await capture(t);
  const ep = await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: c.url, ...endpoint } });
  assert.equal(ep.status, 201, JSON.stringify(ep.body));
  const secret = async () => (await svix(`/app/${app.id}/endpoint/${ep.body.id}/secret`)).body.key as string;
  const send = async (payload: unknown) => (await svix(`/app/${app.id}/msg`, { method: "POST", body: { eventType: TYPE, payload } })).body;
  return { app, ep: ep.body, c, secret, send };
}

const hmac = (secret: string, d: Delivery) =>
  createHmac("sha256", Buffer.from(secret.slice("whsec_".length), "base64")).update(`${d.headers["svix-id"]}.${d.headers["svix-timestamp"]}.${d.body}`).digest("base64");
const sigs = (d: Delivery) => d.headers["svix-signature"].split(" ");

test("E-019: a delivery carries svix-id, svix-timestamp, and svix-signature, with the payload as compact JSON in its key order", async (t) => {
  const { c, send } = await setup(t);
  const msg = await send({ zeta: 1, alpha: "é", list: [1, 2] });
  const [d] = await c.waitFor(1);
  assert.equal(d.headers["svix-id"], msg.id);
  assert.match(msg.id, /^msg_/);
  assert.ok(Math.abs(Number(d.headers["svix-timestamp"]) - Date.now() / 1000) < 60, "Unix seconds");
  assert.match(d.headers["svix-signature"], /^v1,[A-Za-z0-9+/]+=*$/);
  assert.equal(d.headers["user-agent"], "Svix-Webhooks/1.105.0");
  assert.equal(d.headers["content-type"], "application/json");
  assert.equal(d.body, '{"zeta":1,"alpha":"é","list":[1,2]}');
  assert.equal(d.headers["webhook-id"], undefined, "no Standard Webhooks headers by default");
});

test("E-020: the v1 signature is HMAC-SHA256 over id.timestamp.body with the decoded whsec secret", async (t) => {
  const { c, secret, send } = await setup(t);
  await send({ order: 1 });
  const [d] = await c.waitFor(1);
  assert.equal(sigs(d)[0] === `v1,${hmac(await secret(), d)}`, true);
});

test("E-021: a new endpoint gets whsec_ and 24 random bytes", async (t) => {
  const { secret } = await setup(t);
  const key = await secret();
  assert.equal(key.startsWith("whsec_"), true);
  assert.equal(Buffer.from(key.slice(6), "base64").length, 24);
});

test("E-022: a custom secret needs the whsec_ prefix and 24 to 75 bytes", async (t) => {
  await eventType(TYPE);
  const app = await tempApp(t);
  const make = async (secret: string) => (await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: "https://example.com/hook", secret } })).status;
  const key = (n: number) => `whsec_${randomBytes(n).toString("base64")}`;
  assert.deepEqual([await make(key(23)), await make(key(24)), await make(key(75)), await make(key(76))], [422, 201, 201, 422]);
  assert.equal(await make(randomBytes(32).toString("base64")), 422, "no prefix");
});

test("E-023: after each rotation the old secrets keep signing, so deliveries carry two, then three signatures", async (t) => {
  const { app, ep, c, secret, send } = await setup(t);
  const first = await secret();
  const rotate = () => svix(`/app/${app.id}/endpoint/${ep.id}/secret/rotate`, { method: "POST", body: {} });
  assert.equal((await rotate()).status, 200);
  const second = await secret();
  assert.notEqual(second === first, true);
  await send({ n: 1 });
  const [d1] = await c.waitFor(1);
  assert.equal(sigs(d1).length, 2);
  assert.equal(sigs(d1).includes(`v1,${hmac(first, d1)}`), true, "the old secret verifies");
  assert.equal(sigs(d1).includes(`v1,${hmac(second, d1)}`), true, "the new secret verifies");
  await rotate();
  await send({ n: 2 });
  const d2 = (await c.waitFor(2))[1];
  assert.equal(sigs(d2).length, 3);
});

test("E-024: rotation takes a chosen key and refuses a short one", async (t) => {
  const { app, ep, secret } = await setup(t);
  const chosen = `whsec_${randomBytes(32).toString("base64")}`;
  const rotate = (key: string) => svix(`/app/${app.id}/endpoint/${ep.id}/secret/rotate`, { method: "POST", body: { key } });
  assert.equal((await rotate(chosen)).status, 200);
  assert.equal((await secret()) === chosen, true);
  assert.equal((await rotate(`whsec_${randomBytes(10).toString("base64")}`)).status, 422);
});

test("E-025: a whsk_ key makes the endpoint sign v1a with Ed25519, and it reports the whpk_ public key", async (t) => {
  const out = svixCli(["asymmetric-key", "generate"]);
  const whsk = out.match(/whsk_\S+/)?.[0] ?? "";
  const whpk = out.match(/whpk_\S+/)?.[0] ?? "";
  assert.equal(Buffer.from(whsk.slice(5), "base64").length, 64);
  assert.equal(Buffer.from(whpk.slice(5), "base64").length, 32);
  const { c, secret, send } = await setup(t, { secret: whsk });
  assert.equal((await secret()) === whpk, true);
  await send({ signed: "ed25519" });
  const [d] = await c.waitFor(1);
  assert.match(d.headers["svix-signature"], /^v1a,/);
  const key = createPublicKey({ key: Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(whpk.slice(5), "base64")]), format: "der", type: "spki" });
  const signature = Buffer.from(sigs(d)[0].slice(4), "base64");
  assert.equal(signature.length, 64);
  assert.equal(verify(null, Buffer.from(`${d.headers["svix-id"]}.${d.headers["svix-timestamp"]}.${d.body}`), key, signature), true);
});

test("E-026: the JS SDK 2.11.2 verifies v1 signatures, returns undefined, and throws on a v1a-only header", async (t) => {
  const hmacEp = await setup(t);
  await hmacEp.send({ sdk: 1 });
  const [d] = await hmacEp.c.waitFor(1);
  assert.equal(new Webhook(await hmacEp.secret()).verify(d.body, d.headers), undefined, "parse the body yourself after verify");

  const whpk = svixCli(["asymmetric-key", "generate"]);
  const asym = await setup(t, { secret: whpk.match(/whsk_\S+/)?.[0] });
  await asym.send({ sdk: 2 });
  const [a] = await asym.c.waitFor(1);
  assert.throws(() => new Webhook(whpk.match(/whpk_\S+/)?.[0] ?? "").verify(a.body, a.headers));
});

test("E-027: the SDK allows 300 s of clock skew each way and refuses a changed body", async (t) => {
  const { c, secret, send } = await setup(t);
  await send({ skew: true });
  const [d] = await c.waitFor(1);
  const wh = new Webhook(await secret());
  const at = (offset: number) => {
    const ts = Math.floor(Date.now() / 1000) + offset;
    const headers = { ...d.headers, "svix-timestamp": String(ts), "svix-signature": wh.sign(d.headers["svix-id"], new Date(ts * 1000), d.body) };
    try {
      wh.verify(d.body, headers);
      return "ok";
    } catch (e) {
      return (e as Error).message;
    }
  };
  assert.deepEqual([at(-290), at(290)], ["ok", "ok"]);
  assert.equal(at(-310), "Message timestamp too old");
  assert.equal(at(310), "Message timestamp too new");
  assert.throws(() => wh.verify(d.body.replace("true", "false"), d.headers), /No matching signature/);
});

test("E-028: the SDK also reads the Standard Webhooks header names", async (t) => {
  const { c, secret, send } = await setup(t);
  await send({ standard: true });
  const [d] = await c.waitFor(1);
  const headers = { "webhook-id": d.headers["svix-id"], "webhook-timestamp": d.headers["svix-timestamp"], "webhook-signature": d.headers["svix-signature"] };
  const wh = new Webhook(await secret());
  assert.doesNotThrow(() => wh.verify(d.body, headers));
});
