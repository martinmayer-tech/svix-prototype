// REQ-003 event relay (feature 0000003, AC-3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { startFakeSvix } from "./fake-svix.ts";
import { SvixTarget } from "../src/svix-target.ts";
import { Relay } from "../src/relay.ts";
import { eventTypes } from "@svix-prototype/core-api/events";

const quiet = { info() {}, warn() {}, error() {} };

function event(id = "evt_000000000001") {
  return {
    id, type: "product.created", occurredAt: "2026-12-07T20:00:00.000Z",
    data: { product: { id: "prd_000000000001", sku: "SKU-1", name: "Lamp", priceMinor: 100, currency: "GBP", status: "active", createdAt: "2026-12-07T20:00:00.000Z", updatedAt: "2026-12-07T20:00:00.000Z" } },
  };
}

async function setup(t: any, apps = ["partner-a", "partner-b"]) {
  const svix = await startFakeSvix({ apps, pageSize: 1 });
  t.after(() => svix.close());
  const target = new SvixTarget({ serverUrl: svix.url, token: "test-token" });
  return { svix, relay: new Relay({ target, log: quiet }) };
}

test("REQ-003: start registers each event type with its schema, and a restart updates them", async (t) => {
  const { svix, relay } = await setup(t);
  await relay.start();
  assert.deepEqual([...svix.eventTypes.keys()].sort(), Object.keys(eventTypes).sort());
  for (const [name, def] of Object.entries(eventTypes)) {
    assert.deepEqual(svix.eventTypes.get(name).schemas, { "1": def.schema });
    assert.equal(svix.eventTypes.get(name).description, def.description);
  }
  await relay.start();
  const n = Object.keys(eventTypes).length;
  assert.equal(svix.calls.filter((c) => c.startsWith("PUT /api/v1/event-type/")).length, 2 * n);
  assert.equal(svix.eventTypes.size, n);
});

test("REQ-003: a valid event reaches each application once, even when delivered twice", async (t) => {
  const { svix, relay } = await setup(t);
  const raw = JSON.stringify(event());
  assert.deepEqual(await relay.handle(raw), { outcome: "sent", applications: 2 });
  assert.deepEqual(await relay.handle(raw), { outcome: "sent", applications: 2 });
  for (const app of ["app_0", "app_1"]) {
    const list = svix.messages.get(app) ?? [];
    assert.equal(list.length, 1);
    assert.equal(list[0].eventType, "product.created");
    assert.equal(list[0].eventId, "evt_000000000001");
    assert.deepEqual(list[0].payload, event());
  }
});

test("REQ-003: an invalid event is rejected and sends nothing", async (t) => {
  const { svix, relay } = await setup(t);
  const bad = { ...event(), data: { product: { id: "prd_000000000001" } } };
  assert.equal((await relay.handle(JSON.stringify(bad))).outcome, "rejected");
  assert.equal((await relay.handle("not json")).outcome, "rejected");
  assert.equal((await relay.handle(JSON.stringify({ ...event(), type: "order.created" }))).outcome, "rejected");
  assert.equal(svix.messages.size, 0);
});

test("REQ-003: a Svix failure throws, so Kafka delivers the record again", async (t) => {
  const { svix, relay } = await setup(t, ["partner-a"]);
  svix.failMessages = true;
  await assert.rejects(relay.handle(JSON.stringify(event())));
  svix.failMessages = false;
  assert.equal((await relay.handle(JSON.stringify(event()))).outcome, "sent");
  assert.equal(svix.messages.get("app_0")?.length, 1);
});

test("REQ-003: no partner application means nothing to send", async (t) => {
  const { relay } = await setup(t, []);
  assert.deepEqual(await relay.handle(JSON.stringify(event())), { outcome: "sent", applications: 0 });
});
