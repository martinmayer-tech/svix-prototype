// REQ-004 live delivery (feature 0000004, AC-5). Needs `npm run stack:up` first.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Svix } from "svix";
import { stackEnv, startService, until } from "./stack.ts";

const secret = () => `whsec_${randomBytes(24).toString("base64")}`;

test("REQ-004: Svix delivers to two receivers with different auth options and fails a wrong token", async (t) => {
  const env = stackEnv();
  const svix = new Svix(env.SVIX_API_TOKEN, { serverUrl: env.SVIX_SERVER_URL });
  const app = await svix.application.create({ name: "Delivery test partner", uid: `delivery-${randomBytes(4).toString("hex")}` });
  t.after(() => svix.application.delete(app.id));

  const listening = /Server listening at http:\/\/[^\s"]+:(\d+)/;
  const a = { secret: secret(), token: randomBytes(16).toString("hex") };
  const b = { secret: secret(), key: randomBytes(16).toString("hex") };
  const receiverA = startService("partner-receiver", "src/server.ts", listening, {
    ...env, HOST: "0.0.0.0", PORT: "0", PARTNER_ID: "partner-a", WEBHOOK_SECRET: a.secret, AUTH_MODE: "bearer", AUTH_VALUE: a.token,
  });
  const receiverB = startService("partner-receiver", "src/server.ts", listening, {
    ...env, HOST: "0.0.0.0", PORT: "0", PARTNER_ID: "partner-b", WEBHOOK_SECRET: b.secret, AUTH_MODE: "api-key", AUTH_VALUE: b.key,
  });
  const api = startService("core-api", "src/server.ts", /Server listening at (http:\/\/127\.0\.0\.1:\d+)/, { ...env, PORT: "0" });
  const relay = startService("event-relay", "src/main.ts", /event-relay consuming/, env);
  t.after(() => { for (const s of [receiverA, receiverB, api, relay]) s.child.kill(); });
  const [portA, portB, base] = [(await receiverA.match)[1], (await receiverB.match)[1], (await api.match)[1]];
  await relay.match;

  const url = (port: string) => `http://host.docker.internal:${port}/webhooks/svix`;
  const all = ["product.created", "product.updated", "product.deleted"];
  const epA = await svix.endpoint.create(app.id, { url: url(portA), secret: a.secret, eventTypes: all });
  await svix.endpoint.setHeaders(app.id, epA.id, { headers: { Authorization: `Bearer ${a.token}` } });
  const epB = await svix.endpoint.create(app.id, { url: url(portB), secret: b.secret, eventTypes: ["product.created"] });
  await svix.endpoint.setHeaders(app.id, epB.id, { headers: { "X-Api-Key": b.key } });
  const epWrong = await svix.endpoint.create(app.id, { url: url(portA), secret: a.secret, eventTypes: ["product.created"] });
  await svix.endpoint.setHeaders(app.id, epWrong.id, { headers: { Authorization: "Bearer wrong-token" } });

  const sku = `DELIVERY-${randomBytes(3).toString("hex")}`;
  const product = await (await fetch(`${base}/v1/products`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ sku, name: "Delivered lamp", priceMinor: 900, currency: "GBP", status: "active" }),
  })).json();
  assert.equal((await fetch(`${base}/v1/products/${product.id}`, {
    method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ priceMinor: 950 }),
  })).status, 200);

  const received = async (port: string) =>
    ((await (await fetch(`http://127.0.0.1:${port}/v1/webhooks`)).json()).items as any[])
      .filter((w) => (w.payload.data.product?.id ?? w.payload.data.id) === product.id);
  const fail = (err: Error) => { throw new Error(`${err.message}\nrelay:\n${relay.output().slice(-1500)}\nreceiver A:\n${receiverA.output().slice(-1500)}`); };

  const gotA = await until(async () => { const r = await received(portA); return r.length >= 2 ? r : undefined; }, 30_000).catch(fail);
  assert.deepEqual(gotA.map((w) => w.eventType).sort(), ["product.created", "product.updated"]);
  assert.deepEqual(gotA.find((w) => w.eventType === "product.created").payload.data.product, product);
  assert.deepEqual(gotA.find((w) => w.eventType === "product.updated").payload.data.changed, ["priceMinor"]);

  const gotB = await until(async () => { const r = await received(portB); return r.length >= 1 ? r : undefined; }, 10_000).catch(fail);
  await new Promise((r) => setTimeout(r, 500));
  assert.deepEqual((await received(portB)).map((w) => w.eventType), ["product.created"], "the filter keeps updates away from B");
  assert.equal(gotB[0].payload.data.product.sku, sku);

  const refused = await until(async () => {
    const attempts = await svix.messageAttempt.listByEndpoint(app.id, epWrong.id, {});
    return attempts.data.find((x) => x.responseStatusCode === 401);
  }, 10_000);
  assert.notEqual(refused.status, 0, "Svix records the wrong-token attempt as not successful");
  const good = await svix.messageAttempt.listByEndpoint(app.id, epA.id, {});
  assert.ok(good.data.length >= 2 && good.data.every((x) => x.responseStatusCode === 204));
});
