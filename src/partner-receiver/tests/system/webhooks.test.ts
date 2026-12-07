// REQ-001 receiver checks and REQ-002 receiver store (feature 0000004, AC-1 and AC-3).
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Webhook } from "svix";
import { buildApp, type ReceiverConfig } from "../../src/app.ts";

const secret = `whsec_${randomBytes(24).toString("base64")}`;

async function start(t: TestContext, config: Partial<ReceiverConfig> = {}) {
  const app = await buildApp({ partnerId: "partner-test", webhookSecret: secret, authMode: "none", authValue: "", ...config });
  const url = await app.listen({ host: "127.0.0.1", port: 0 });
  t.after(() => app.close());
  return url;
}

let seq = 0;
function created(id = `evt_${String(++seq).padStart(12, "0")}`) {
  return {
    id, type: "product.created", occurredAt: "2026-12-07T20:00:00.000Z",
    data: { product: { id: "prd_000000000001", sku: "SKU-1", name: "Lamp", priceMinor: 100, currency: "GBP", status: "active", createdAt: "2026-12-07T20:00:00.000Z", updatedAt: "2026-12-07T20:00:00.000Z" } },
  };
}

function signed(payload: unknown, opts: { msgId?: string; at?: Date; key?: string } = {}) {
  const body = JSON.stringify(payload);
  const msgId = opts.msgId ?? `msg_${randomBytes(8).toString("hex")}`;
  const at = opts.at ?? new Date();
  const signature = new Webhook(opts.key ?? secret).sign(msgId, at, body);
  return { body, headers: { "content-type": "application/json", "svix-id": msgId, "svix-timestamp": String(Math.floor(at.getTime() / 1000)), "svix-signature": signature } };
}

async function post(base: string, req: { body: string; headers: Record<string, string> }, extra: Record<string, string> = {}) {
  const started = Date.now();
  const res = await fetch(`${base}/webhooks/svix`, { method: "POST", headers: { ...req.headers, ...extra }, body: req.body });
  return { status: res.status, ms: Date.now() - started, type: res.headers.get("content-type") };
}

async function stored(base: string) {
  return (await (await fetch(`${base}/v1/webhooks`)).json()).items as any[];
}

test("REQ-001: wrong auth, a bad signature, an old timestamp, and a bad shape are refused", async (t) => {
  const base = await start(t, { authMode: "bearer", authValue: "right-token" });
  const auth = { authorization: "Bearer right-token" };
  assert.equal((await post(base, signed(created()))).status, 401);
  assert.equal((await post(base, signed(created()), { authorization: "Bearer wrong-token" })).status, 401);
  assert.equal((await post(base, signed(created(), { key: `whsec_${randomBytes(24).toString("base64")}` }), auth)).status, 401);
  assert.equal((await post(base, signed(created(), { at: new Date(Date.now() - 10 * 60_000) }), auth)).status, 401);
  const tampered = signed(created());
  tampered.body = tampered.body.replace("Lamp", "Lump");
  assert.equal((await post(base, tampered, auth)).status, 401);
  const badShape = await post(base, signed({ ...created(), data: { product: { id: "prd_000000000001" } } }), auth);
  assert.equal(badShape.status, 422);
  assert.match(badShape.type ?? "", /^application\/problem\+json/);
  assert.equal((await post(base, signed({ ...created(), type: "order.created" }), auth)).status, 422);
  assert.deepEqual(await stored(base), []);
});

test("REQ-001: each auth option accepts its own credential", async (t) => {
  const cases: [ReceiverConfig["authMode"], string, Record<string, string>][] = [
    ["none", "", {}],
    ["bearer", "tok-1", { authorization: "Bearer tok-1" }],
    ["api-key", "key-1", { "x-api-key": "key-1" }],
    ["basic", "user:pass", { authorization: `Basic ${Buffer.from("user:pass").toString("base64")}` }],
  ];
  for (const [authMode, authValue, headers] of cases) {
    const base = await start(t, { authMode, authValue });
    const res = await post(base, signed(created()), headers);
    assert.equal(res.status, 204, authMode);
    assert.ok(res.ms < 200, `${authMode} took ${res.ms} ms`);
    if (authMode !== "none") assert.equal((await post(base, signed(created()))).status, 401, `${authMode} without credential`);
  }
});

test("REQ-002: a retried svix-id is stored once, and the list is newest first", async (t) => {
  const base = await start(t);
  const first = signed(created("evt_000000000101"), { msgId: "msg_retry" });
  assert.equal((await post(base, first)).status, 204);
  assert.equal((await post(base, signed(created("evt_000000000101"), { msgId: "msg_retry" }))).status, 204);
  assert.equal((await post(base, signed(created("evt_000000000102")))).status, 204);
  const items = await stored(base);
  assert.equal(items.length, 2);
  assert.equal(items[0].payload.id, "evt_000000000102");
  assert.equal(items[1].svixId, "msg_retry");
  assert.equal(items[1].eventType, "product.created");
  assert.match(items[1].receivedAt, /^\d{4}-\d\d-\d\dT/);
});

test("REQ-002: the spec documents the receiver routes", async (t) => {
  const base = await start(t);
  const spec = await (await fetch(`${base}/openapi.json`)).json();
  assert.equal(spec.openapi, "3.1.0");
  assert.ok(spec.paths["/webhooks/svix"].post);
  assert.ok(spec.paths["/v1/webhooks"].get);
  assert.equal((await fetch(`${base}/health`)).status, 200);
});
