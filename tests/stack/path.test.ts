// REQ-004 whole event path (feature 0000003, AC-4). Needs `npm run stack:up` first.
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { Svix } from "svix";
import { stackEnv, startService, until } from "./stack.ts";

test("REQ-004: a product change reaches a partner application in Svix", async (t) => {
  const env = stackEnv();
  for (const key of ["KAFKA_BROKERS", "SVIX_SERVER_URL", "SVIX_API_TOKEN"]) assert.ok(env[key], `${key} is set`);
  const svix = new Svix(env.SVIX_API_TOKEN, { serverUrl: env.SVIX_SERVER_URL });
  const app = await svix.application.create({ name: "Stack test partner", uid: `stack-${randomBytes(4).toString("hex")}` });
  t.after(() => svix.application.delete(app.id));

  const api = startService("core-api", "src/server.ts", /Server listening at (http:\/\/127\.0\.0\.1:\d+)/, { ...env, PORT: "0" });
  const relay = startService("event-relay", "src/main.ts", /event-relay consuming/, env);
  t.after(() => { api.child.kill(); relay.child.kill(); });
  const base = (await api.match)[1];
  await relay.match;

  const create = async (sku: string) => {
    const res = await fetch(`${base}/v1/products`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sku, name: "Stack lamp", priceMinor: 2500, currency: "GBP", status: "active" }),
    });
    assert.equal(res.status, 201);
    return res.json();
  };
  const message = (productId: string, timeoutMs: number) => until(async () => {
    const page = await svix.message.list(app.id, { limit: 50, withContent: true });
    return page.data.find((m) => (m.payload as any).data?.product?.id === productId);
  }, timeoutMs).catch((err) => {
    throw new Error(`${err.message}\nevent-relay log:\n${relay.output().slice(-3000)}`);
  });

  // The first event waits for the consumer group to join. The second one measures a warm path.
  const suffix = randomBytes(3).toString("hex");
  await message((await create(`STACK-WARM-${suffix}`)).id, 30_000);
  const started = Date.now();
  const product = await create(`STACK-${suffix}`);
  const msg = await message(product.id, 5_000);
  const elapsed = Date.now() - started;

  assert.equal(msg.eventType, "product.created");
  assert.match(msg.eventId ?? "", /^evt_[0-9a-z]{12}$/);
  assert.deepEqual((msg.payload as any).data.product, product);
  assert.ok(elapsed < 5_000, `path took ${elapsed} ms`);
  t.diagnostic(`warm path: ${elapsed} ms`);

  const types = await svix.eventType.list({ limit: 50, withContent: true });
  for (const name of ["product.created", "product.updated", "product.deleted"]) {
    assert.ok(types.data.find((e) => e.name === name)?.schemas, `${name} has a schema in Svix`);
  }
});
