// REQ-002 product events (feature 0000003, AC-2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Ajv2020 } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { start, call, product } from "./harness.ts";
import { MemoryPublisher, type EventPublisher, type ProductEvent } from "../../src/events/publisher.ts";
import { eventTypes, PRODUCT_EVENTS_TOPIC } from "../../src/events/schemas.ts";

const ajv = new Ajv2020({ strict: false });
addFormats.default(ajv);

function assertMatchesSchema(event: ProductEvent) {
  const check = ajv.compile(eventTypes[event.type].schema);
  assert.ok(check(event), `${event.type}: ${ajv.errorsText(check.errors)}`);
}

test("REQ-002: each product change publishes one typed event", async (t) => {
  const publisher = new MemoryPublisher();
  const base = await start(t, { publisher });
  const created = (await call(base, "POST", "/v1/products", product("SKU-EV"))).body;
  await call(base, "PATCH", `/v1/products/${created.id}`, { priceMinor: 1234, name: "Desk lamp" });
  await call(base, "DELETE", `/v1/products/${created.id}`);

  assert.deepEqual(publisher.events.map((e) => e.event.type), ["product.created", "product.updated", "product.deleted"]);
  assert.ok(publisher.events.every((e) => e.key === created.id));
  for (const { event } of publisher.events) {
    assert.match(event.id, /^evt_[0-9a-z]{12}$/);
    assertMatchesSchema(event);
  }
  const [c, u, d] = publisher.events.map((e) => e.event);
  assert.deepEqual(c.data, { product: created });
  assert.equal(u.data.product.priceMinor, 1234);
  assert.deepEqual(u.data.changed, ["priceMinor"]);
  assert.deepEqual(d.data, { id: created.id, sku: "SKU-EV" });
  assert.equal(new Set(publisher.events.map((e) => e.event.id)).size, 3);
});

test("REQ-002: failed calls publish nothing", async (t) => {
  const publisher = new MemoryPublisher();
  const base = await start(t, { publisher });
  await call(base, "POST", "/v1/products", { sku: "" });
  await call(base, "PATCH", "/v1/products/prd_000000000000", { name: "x" });
  await call(base, "DELETE", "/v1/products/prd_000000000000");
  assert.equal(publisher.events.length, 0);
});

test("REQ-002: a failed publish still returns the API result", async (t) => {
  const failing: EventPublisher = { async publish() { throw new Error("broker down"); }, async close() {} };
  const base = await start(t, { publisher: failing });
  assert.equal((await call(base, "POST", "/v1/products", product("SKU-FAIL"))).status, 201);
});

test("REQ-002: every event type has a distinct schema and the topic name", () => {
  assert.equal(PRODUCT_EVENTS_TOPIC, "core-api.product-events");
  assert.deepEqual(Object.keys(eventTypes).sort(), [
    "category.created", "category.deleted", "category.updated",
    "customer.created", "customer.deleted", "customer.updated",
    "order.created", "order.status_changed",
    "product.created", "product.deleted", "product.updated",
  ]);
  for (const [name, t] of Object.entries(eventTypes)) {
    assert.equal(t.schema.properties.type.const, name);
    assert.ok(t.description.length > 0);
  }
});

test("REQ-005 (0000007): a full flow emits one valid event per change, and failed calls emit none", async (t) => {
  const publisher = new MemoryPublisher();
  const base = await start(t, { publisher });
  const cat = (await call(base, "POST", "/v1/categories", { name: "Lighting", slug: "lighting" })).body;
  const prod = (await call(base, "POST", "/v1/products", { ...product("SKU-F"), categoryId: cat.id })).body;
  const cus = (await call(base, "POST", "/v1/customers", { email: "ada@example.com", name: "Ada", country: "GB" })).body;
  const ord = (await call(base, "POST", "/v1/orders", { customerId: cus.id, lines: [{ productId: prod.id, quantity: 2 }] })).body;
  await call(base, "POST", `/v1/orders/${ord.id}/status`, { status: "paid" });
  await call(base, "PATCH", `/v1/products/${prod.id}`, { categoryId: null });
  await call(base, "PATCH", `/v1/categories/${cat.id}`, { description: "Lamps" });
  await call(base, "PATCH", `/v1/customers/${cus.id}`, { country: "IE" });
  await call(base, "DELETE", `/v1/categories/${cat.id}`);
  const before = publisher.events.length;
  await call(base, "DELETE", `/v1/customers/${cus.id}`);
  await call(base, "POST", `/v1/orders/${ord.id}/status`, { status: "pending" });
  await call(base, "POST", "/v1/orders", { customerId: cus.id, lines: [{ productId: "prd_000000000000", quantity: 1 }] });
  await call(base, "POST", "/v1/categories", { name: "Dup", slug: "lighting-x", extra: true });
  assert.equal(publisher.events.length, before, "refused calls emit nothing");

  assert.deepEqual(publisher.events.map((e) => e.event.type), [
    "category.created", "product.created", "customer.created", "order.created", "order.status_changed",
    "product.updated", "category.updated", "customer.updated", "category.deleted",
  ]);
  for (const { event } of publisher.events) assertMatchesSchema(event);
  assert.deepEqual(publisher.events[5].event.data.changed, ["categoryId"]);
  assert.equal("categoryId" in publisher.events[5].event.data.product, false);
});
