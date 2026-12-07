// REQ-002 links, REQ-003 orders, REQ-004 order filters, and REQ-005 order events (feature 0000007, AC-2 to AC-5).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, call, product } from "./harness.ts";
import { MemoryPublisher } from "../../src/events/publisher.ts";

async function seed(base: string) {
  const customer = (await call(base, "POST", "/v1/customers", { email: "ada@example.com", name: "Ada", country: "GB" })).body;
  const lamp = (await call(base, "POST", "/v1/products", { ...product("LAMP"), name: "Lamp", priceMinor: 2500 })).body;
  const bulb = (await call(base, "POST", "/v1/products", { ...product("BULB"), name: "Bulb", priceMinor: 300 })).body;
  return { customer, lamp, bulb };
}

test("REQ-003: an order copies each line's price and totals the lines", async (t) => {
  const base = await start(t);
  const { customer, lamp, bulb } = await seed(base);
  const res = await call(base, "POST", "/v1/orders", { customerId: customer.id, lines: [{ productId: lamp.id, quantity: 2 }, { productId: bulb.id, quantity: 3 }] });
  assert.equal(res.status, 201);
  const order = res.body;
  assert.match(order.id, /^ord_[0-9a-z]{12}$/);
  assert.equal(res.headers.get("location"), `/v1/orders/${order.id}`);
  assert.equal(order.status, "pending");
  assert.equal(order.currency, "GBP");
  assert.deepEqual(order.lines, [
    { productId: lamp.id, sku: "LAMP", name: "Lamp", quantity: 2, unitPriceMinor: 2500, lineTotalMinor: 5000 },
    { productId: bulb.id, sku: "BULB", name: "Bulb", quantity: 3, unitPriceMinor: 300, lineTotalMinor: 900 },
  ]);
  assert.equal(order.totalMinor, 5900);
  assert.deepEqual((await call(base, "GET", `/v1/orders/${order.id}`)).body, order);

  await call(base, "PATCH", `/v1/products/${lamp.id}`, { priceMinor: 9999 });
  assert.equal((await call(base, "DELETE", `/v1/products/${bulb.id}`)).status, 204);
  assert.deepEqual((await call(base, "GET", `/v1/orders/${order.id}`)).body, order, "a later price change or delete leaves the order intact");
  assert.equal((await call(base, "PATCH", `/v1/orders/${order.id}`, { status: "paid" })).status, 404, "orders have no PATCH");
  assert.equal((await call(base, "DELETE", `/v1/orders/${order.id}`)).status, 404, "orders have no delete");
});

test("REQ-002: an order names a real customer and real products, and a customer with orders stays", async (t) => {
  const base = await start(t);
  const { customer, lamp } = await seed(base);
  const noCustomer = await call(base, "POST", "/v1/orders", { customerId: "cus_000000000000", lines: [{ productId: lamp.id, quantity: 1 }] });
  assert.equal(noCustomer.status, 409);
  assert.match(noCustomer.body.detail, /No customer cus_000000000000/);
  const noProduct = await call(base, "POST", "/v1/orders", { customerId: customer.id, lines: [{ productId: "prd_000000000000", quantity: 1 }] });
  assert.equal(noProduct.status, 409);
  assert.match(noProduct.body.detail, /No product prd_000000000000/);
  assert.equal((await call(base, "POST", "/v1/orders", { customerId: customer.id, lines: [{ productId: lamp.id, quantity: 1 }] })).status, 201);
  const inUse = await call(base, "DELETE", `/v1/customers/${customer.id}`);
  assert.equal(inUse.status, 409);
  assert.match(inUse.body.detail, /1 order/);
});

test("REQ-003: bad order bodies get 400", async (t) => {
  const base = await start(t);
  const { customer, lamp, bulb } = await seed(base);
  const euro = (await call(base, "POST", "/v1/products", { ...product("EURO"), currency: "EUR" })).body;
  const line = (productId: string, quantity = 1) => ({ productId, quantity });
  const bad = [
    { customerId: customer.id, lines: [] },
    { customerId: customer.id, lines: Array.from({ length: 51 }, () => line(lamp.id)) },
    { customerId: customer.id, lines: [line(lamp.id, 0)] },
    { customerId: customer.id, lines: [line(lamp.id, 1.5)] },
    { customerId: customer.id, lines: [line(lamp.id), line(euro.id)] },
    { customerId: customer.id, lines: [line(lamp.id), line(lamp.id)] },
    { customerId: customer.id, lines: [line(bulb.id)], status: "paid" },
    { lines: [line(lamp.id)] },
  ];
  for (const body of bad) {
    const res = await call(base, "POST", "/v1/orders", body);
    assert.equal(res.status, 400, JSON.stringify(body).slice(0, 120));
    assert.equal(res.body.status, 400);
  }
  assert.equal((await call(base, "GET", "/v1/orders")).body.items.length, 0);
});

test("REQ-003: status moves only along the allowed steps", async (t) => {
  const base = await start(t);
  const { customer, lamp } = await seed(base);
  const place = async () => (await call(base, "POST", "/v1/orders", { customerId: customer.id, lines: [{ productId: lamp.id, quantity: 1 }] })).body.id;
  const step = (id: string, status: string) => call(base, "POST", `/v1/orders/${id}/status`, { status });

  const a = await place();
  assert.equal((await step(a, "shipped")).status, 409, "pending cannot ship");
  assert.equal((await step(a, "pending")).status, 409, "no step to the same status");
  const paid = await step(a, "paid");
  assert.equal(paid.status, 200);
  assert.equal(paid.body.status, "paid");
  assert.equal((await step(a, "shipped")).body.status, "shipped");
  const back = await step(a, "cancelled");
  assert.equal(back.status, 409);
  assert.match(back.body.detail, /shipped to cancelled/);

  const b = await place();
  assert.equal((await step(b, "cancelled")).status, 200);
  assert.equal((await step(b, "paid")).status, 409, "cancelled is final");
  const c = await place();
  await step(c, "paid");
  assert.equal((await step(c, "cancelled")).status, 200, "paid can cancel");

  assert.equal((await step(a, "lost")).status, 400);
  assert.equal((await step("ord_000000000000", "paid")).status, 404);
});

test("REQ-004: orders filter by status and customer, and a list of 1000 answers in under 100 ms", async (t) => {
  const base = await start(t);
  const { customer, lamp } = await seed(base);
  const other = (await call(base, "POST", "/v1/customers", { email: "alan@example.com", name: "Alan", country: "GB" })).body;
  const ids: string[] = [];
  for (let i = 0; i < 1000; i++) {
    const who = i % 4 === 0 ? other.id : customer.id;
    ids.push((await call(base, "POST", "/v1/orders", { customerId: who, lines: [{ productId: lamp.id, quantity: 1 }] })).body.id);
  }
  for (const id of ids.slice(0, 10)) await call(base, "POST", `/v1/orders/${id}/status`, { status: "paid" });

  const paid = await call(base, "GET", "/v1/orders?status=paid&limit=100");
  assert.deepEqual(paid.body.items.map((o: any) => o.id), ids.slice(0, 10));
  const mine = await call(base, "GET", `/v1/orders?customerId=${other.id}&status=paid`);
  assert.deepEqual(mine.body.items.map((o: any) => o.id), [ids[0], ids[4], ids[8]]);

  let seen = 0;
  let cursor: string | null = null;
  do {
    const page: any = await call(base, "GET", `/v1/orders?customerId=${other.id}&limit=100${cursor ? `&cursor=${cursor}` : ""}`);
    seen += page.body.items.length;
    cursor = page.body.nextCursor;
  } while (cursor);
  assert.equal(seen, 250);

  const t0 = performance.now();
  const last = await call(base, "GET", "/v1/orders?status=pending&limit=100");
  const ms = performance.now() - t0;
  assert.equal(last.body.items.length, 100);
  assert.ok(ms < 100, `took ${ms.toFixed(0)} ms`);
  assert.equal((await call(base, "GET", "/v1/orders?status=lost")).status, 400);
});

test("REQ-005: placing and stepping an order publishes one event each", async (t) => {
  const publisher = new MemoryPublisher();
  const base = await start(t, { publisher });
  const { customer, lamp } = await seed(base);
  publisher.events.length = 0;
  const order = (await call(base, "POST", "/v1/orders", { customerId: customer.id, lines: [{ productId: lamp.id, quantity: 1 }] })).body;
  await call(base, "POST", `/v1/orders/${order.id}/status`, { status: "shipped" });
  const paid = (await call(base, "POST", `/v1/orders/${order.id}/status`, { status: "paid" })).body;
  assert.deepEqual(publisher.events.map((e) => e.event.type), ["order.created", "order.status_changed"]);
  assert.ok(publisher.events.every((e) => e.key === order.id));
  assert.deepEqual(publisher.events[0].event.data, { order });
  assert.deepEqual(publisher.events[1].event.data, { order: paid, from: "pending", to: "paid" });
});
