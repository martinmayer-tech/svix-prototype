// REQ-006 order events live (feature 0000007, AC-6). Needs `npm run stack:up` first.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Svix } from "svix";
import { stackEnv, startService, until } from "./stack.ts";

test("REQ-006: a receiver with no filter gets the order events with their own shapes", async (t) => {
  const env = stackEnv();
  const svix = new Svix(env.SVIX_API_TOKEN, { serverUrl: env.SVIX_SERVER_URL });
  const app = await svix.application.create({ name: "Order events partner", uid: `orders-${randomBytes(4).toString("hex")}` });
  t.after(() => svix.application.delete(app.id));

  const listening = /Server listening at http:\/\/[^\s"]+:(\d+)/;
  const secret = `whsec_${randomBytes(24).toString("base64")}`;
  const receiver = startService("partner-receiver", "src/server.ts", listening, {
    ...env, HOST: "0.0.0.0", PORT: "0", PARTNER_ID: "orders", WEBHOOK_SECRET: secret, AUTH_MODE: "none", AUTH_VALUE: "",
  });
  const api = startService("core-api", "src/server.ts", /Server listening at (http:\/\/127\.0\.0\.1:\d+)/, { ...env, PORT: "0" });
  const relay = startService("event-relay", "src/main.ts", /event-relay consuming/, env);
  t.after(() => { for (const s of [receiver, api, relay]) s.child.kill(); });
  const [port, base] = [(await receiver.match)[1], (await api.match)[1]];
  await relay.match;
  await svix.endpoint.create(app.id, { url: `http://host.docker.internal:${port}/webhooks/svix`, secret });

  const post = async (path: string, body: object) => {
    const res = await fetch(base + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    assert.ok(res.status < 300, `${path} answered ${res.status}`);
    return res.json();
  };
  const run = randomBytes(3).toString("hex");
  const customer = await post("/v1/customers", { email: `buyer-${run}@example.com`, name: "Live buyer", country: "GB" });
  const product = await post("/v1/products", { sku: `ORD-${run}`, name: "Order lamp", priceMinor: 4200, currency: "GBP", status: "active" });
  const order = await post("/v1/orders", { customerId: customer.id, lines: [{ productId: product.id, quantity: 2 }] });
  await post(`/v1/orders/${order.id}/status`, { status: "paid" });

  const mine = (w: any) => w.payload.data.order?.id === order.id || w.payload.data.customer?.id === customer.id;
  const got = await until(async () => {
    const items = ((await (await fetch(`http://127.0.0.1:${port}/v1/webhooks`)).json()).items as any[]).filter(mine);
    return items.length >= 3 ? items : undefined;
  }, 30_000).catch((err: Error) => { throw new Error(`${err.message}\nrelay:\n${relay.output().slice(-1500)}\nreceiver:\n${receiver.output().slice(-1500)}`); });

  assert.deepEqual(got.map((w) => w.eventType).sort(), ["customer.created", "order.created", "order.status_changed"]);
  const created = got.find((w) => w.eventType === "order.created").payload.data.order;
  assert.equal(created.totalMinor, 8400);
  assert.equal(created.status, "pending");
  const changed = got.find((w) => w.eventType === "order.status_changed").payload.data;
  assert.deepEqual([changed.from, changed.to, changed.order.status], ["pending", "paid", "paid"]);
});
