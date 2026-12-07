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
