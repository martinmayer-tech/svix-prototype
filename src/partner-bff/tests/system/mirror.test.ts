// REQ-002 product mirror and sync (feature 0000006, AC-2 and AC-3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, webhook, product } from "./harness.ts";

const A = "prd_00000000000a";
const B = "prd_00000000000b";
const C = "prd_00000000000c";

test("REQ-002: the mirror applies events in event time order and drops deleted products", async (t) => {
  const { base, fakes } = await start(t, { coreApi: false });
  const later = product(A, { priceMinor: 1500, updatedAt: "2026-12-07T10:02:00.000Z" });
  // Svix delivers the update first and the create after it. The create is older, so it must not win.
  fakes.webhooks.push(
    webhook("product.updated", "2026-12-07T10:02:00.000Z", { product: later, changed: ["priceMinor"] }, "2026-12-07T10:02:01.000Z"),
    webhook("product.created", "2026-12-07T10:00:00.000Z", { product: product(A) }, "2026-12-07T10:02:05.000Z"),
    webhook("product.created", "2026-12-07T10:00:30.000Z", { product: product(B, { sku: "AAA-B" }) }),
    webhook("product.created", "2026-12-07T10:01:00.000Z", { product: product(C) }),
    webhook("product.deleted", "2026-12-07T10:03:00.000Z", { id: C, sku: "SKU-00c" }),
  );
  const res = await fetch(`${base}/api/products`);
  assert.equal(res.status, 200);
  const { items } = await res.json();
  assert.deepEqual(items.map((i: any) => i.product.id), [B, A], "sorted by sku, with C dropped");
  const a = items.find((i: any) => i.product.id === A);
  assert.deepEqual(a.product, later);
  assert.deepEqual(a.lastEvent, { eventType: "product.updated", eventId: fakes.webhooks[0].payload.id, occurredAt: "2026-12-07T10:02:00.000Z" });
  assert.equal(a.sync, "unknown", "no core API configured");
});

test("REQ-002: each product carries its sync state against core-api", async (t) => {
  const { base, fakes } = await start(t);
  const same = product(A);
  fakes.webhooks.push(
    webhook("product.created", "2026-12-07T10:00:00.000Z", { product: same }),
    webhook("product.created", "2026-12-07T10:00:01.000Z", { product: product(B) }),
    webhook("product.created", "2026-12-07T10:00:02.000Z", { product: product(C) }),
  );
  fakes.products.set(A, same);
  fakes.products.set(B, product(B, { priceMinor: 999, updatedAt: "2026-12-07T11:00:00.000Z" }));
  const { items } = await (await fetch(`${base}/api/products`)).json();
  const sync = Object.fromEntries(items.map((i: any) => [i.product.id, i.sync]));
  assert.deepEqual(sync, { [A]: "in-sync", [B]: "different", [C]: "missing" });
  assert.equal(fakes.coreCalls, 3);
});

test("REQ-002: a failed receiver gives 502 on the products call", async (t) => {
  const { base, fakes } = await start(t);
  fakes.receiverDown = true;
  const res = await fetch(`${base}/api/products`);
  assert.equal(res.status, 502);
  assert.match((await res.json()).detail, /receiver/);
});

test("REQ-002: the products call answers in under 300 ms with 100 webhooks", async (t) => {
  const { base, fakes } = await start(t);
  for (let i = 0; i < 100; i++) {
    const id = `prd_${String(i).padStart(12, "0")}`;
    const p = product(id);
    fakes.webhooks.push(webhook("product.created", new Date(Date.UTC(2026, 11, 7, 10, 0, i)).toISOString(), { product: p }));
    fakes.products.set(id, p);
  }
  await fetch(`${base}/api/products`);
  const t0 = performance.now();
  const { items } = await (await fetch(`${base}/api/products`)).json();
  const ms = performance.now() - t0;
  assert.equal(items.length, 100);
  assert.ok(items.every((i: any) => i.sync === "in-sync"));
  assert.ok(ms < 300, `took ${ms.toFixed(0)} ms`);
});
