// REQ-001 BFF feed and summary (feature 0000006, AC-1 and AC-4).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, webhook, product } from "./harness.ts";

const P = "prd_000000000001";

test("REQ-001: the feed lists each webhook newest first with a product summary", async (t) => {
  const { base, fakes } = await start(t);
  fakes.webhooks.push(
    webhook("product.created", "2026-12-07T10:00:00.000Z", { product: product(P) }),
    webhook("product.updated", "2026-12-07T10:01:00.000Z", { product: product(P, { priceMinor: 1200 }), changed: ["priceMinor"] }),
    webhook("product.deleted", "2026-12-07T10:02:00.000Z", { id: P, sku: "SKU-001" }),
  );
  const res = await fetch(`${base}/api/feed`);
  assert.equal(res.status, 200);
  const { items } = await res.json();
  assert.deepEqual(items.map((i: any) => i.eventType), ["product.deleted", "product.updated", "product.created"]);
  assert.deepEqual(items[0], {
    svixId: fakes.webhooks[2].svixId, eventId: fakes.webhooks[2].payload.id, eventType: "product.deleted",
    occurredAt: "2026-12-07T10:02:00.000Z", receivedAt: "2026-12-07T10:02:00.000Z",
    product: { id: P, sku: "SKU-001" },
    subject: { kind: "product", id: P, label: "SKU-001" },
  });
  assert.deepEqual(items[1].product, { id: P, sku: "SKU-001", name: "Desk lamp", priceMinor: 1200, currency: "GBP", status: "active" });
  assert.deepEqual(items[1].changed, ["priceMinor"]);
});

test("REQ-001: the summary counts webhooks by event type", async (t) => {
  const { base, fakes } = await start(t);
  const empty = await (await fetch(`${base}/api/summary`)).json();
  assert.deepEqual(empty, { total: 0, byType: { "product.created": 0, "product.updated": 0, "product.deleted": 0 }, lastReceivedAt: null });
  fakes.webhooks.push(
    webhook("product.created", "2026-12-07T10:00:00.000Z", { product: product(P) }, "2026-12-07T10:00:01.000Z"),
    webhook("product.created", "2026-12-07T10:05:00.000Z", { product: product("prd_000000000002") }, "2026-12-07T10:05:02.000Z"),
  );
  const s = await (await fetch(`${base}/api/summary`)).json();
  assert.deepEqual(s, { total: 2, byType: { "product.created": 2, "product.updated": 0, "product.deleted": 0 }, lastReceivedAt: "2026-12-07T10:05:02.000Z" });
});

test("REQ-001: the partner call names the partner", async (t) => {
  const { base } = await start(t);
  assert.deepEqual(await (await fetch(`${base}/api/partner`)).json(), { id: "partner-a", name: "Partner <A>" });
  assert.deepEqual(await (await fetch(`${base}/health`)).json(), { status: "ok" });
});

test("REQ-001: a failed or slow receiver gives 502 with a problem body", async (t) => {
  const { base, fakes } = await start(t);
  fakes.receiverDown = true;
  for (const path of ["/api/feed", "/api/summary"]) {
    const res = await fetch(base + path);
    assert.equal(res.status, 502, path);
    assert.match(res.headers.get("content-type") ?? "", /application\/problem\+json/);
    const body = await res.json();
    assert.equal(body.status, 502);
    assert.equal(body.title, "Bad Gateway");
    assert.match(body.detail, /receiver/);
  }
  fakes.receiverDown = false;
  fakes.receiverDelayMs = 1000;
  const slow = await fetch(`${base}/api/feed`);
  assert.equal(slow.status, 502);
  assert.match((await slow.json()).detail, /receiver/);
});

test("REQ-005 (0000007): the feed and summary take any event type, and the mirror keeps products only", async (t) => {
  const { base, fakes } = await start(t, { coreApi: false });
  const order = { id: "ord_000000000001", customerId: "cus_000000000001", currency: "GBP", status: "paid", totalMinor: 2500, lines: [{ productId: P, sku: "SKU-001", name: "Desk lamp", quantity: 1, unitPriceMinor: 2500, lineTotalMinor: 2500 }] };
  fakes.webhooks.push(
    webhook("product.created", "2026-12-07T10:00:00.000Z", { product: product(P) }),
    webhook("category.created" as any, "2026-12-07T10:00:01.000Z", { category: { id: "cat_000000000001", name: "Lighting", slug: "lighting" } }),
    webhook("order.created" as any, "2026-12-07T10:00:02.000Z", { order: { ...order, status: "pending" } }),
    webhook("order.status_changed" as any, "2026-12-07T10:00:03.000Z", { order, from: "pending", to: "paid" }),
    webhook("customer.deleted" as any, "2026-12-07T10:00:04.000Z", { id: "cus_000000000002" }),
  );
  const { items } = await (await fetch(`${base}/api/feed`)).json();
  assert.deepEqual(items.map((i: any) => i.subject), [
    { kind: "customer", id: "cus_000000000002", label: "cus_000000000002" },
    { kind: "order", id: "ord_000000000001", label: "pending to paid, GBP 25.00" },
    { kind: "order", id: "ord_000000000001", label: "1 line, GBP 25.00" },
    { kind: "category", id: "cat_000000000001", label: "Lighting" },
    { kind: "product", id: P, label: "SKU-001 Desk lamp" },
  ]);
  assert.equal(items[0].product, undefined);
  assert.equal(items[4].product.sku, "SKU-001");
  const s = await (await fetch(`${base}/api/summary`)).json();
  assert.deepEqual(s.byType, {
    "product.created": 1, "product.updated": 0, "product.deleted": 0,
    "category.created": 1, "order.created": 1, "order.status_changed": 1, "customer.deleted": 1,
  });
  assert.equal(s.total, 5);
  const mirror = await (await fetch(`${base}/api/products`)).json();
  assert.deepEqual(mirror.items.map((m: any) => m.product.id), [P]);
});
