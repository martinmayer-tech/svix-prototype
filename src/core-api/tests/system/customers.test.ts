// REQ-001 customers, REQ-004 customer filters, and REQ-005 customer events (feature 0000007, AC-1, AC-4, AC-5).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, call } from "./harness.ts";
import { MemoryPublisher } from "../../src/events/publisher.ts";

const customer = (email = "ada@example.com", over: object = {}) => ({ email, name: "Ada Lovelace", country: "GB", ...over });

test("REQ-001: create, read, list, update, and delete a customer", async (t) => {
  const base = await start(t);
  const created = await call(base, "POST", "/v1/customers", customer());
  assert.equal(created.status, 201);
  assert.match(created.body.id, /^cus_[0-9a-z]{12}$/);
  assert.equal(created.headers.get("location"), `/v1/customers/${created.body.id}`);
  const id = created.body.id;
  assert.deepEqual((await call(base, "GET", `/v1/customers/${id}`)).body, created.body);
  assert.deepEqual((await call(base, "GET", "/v1/customers")).body, { items: [created.body], nextCursor: null });
  const patched = await call(base, "PATCH", `/v1/customers/${id}`, { country: "IE" });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.country, "IE");
  assert.equal((await call(base, "DELETE", `/v1/customers/${id}`)).status, 204);
  assert.equal((await call(base, "GET", `/v1/customers/${id}`)).status, 404);
  assert.equal((await call(base, "PATCH", `/v1/customers/${id}`, { name: "X" })).status, 404);
});

test("REQ-001: a duplicate email or a bad field is refused", async (t) => {
  const base = await start(t);
  const first = (await call(base, "POST", "/v1/customers", customer("grace@example.com"))).body;
  const dup = await call(base, "POST", "/v1/customers", customer("GRACE@example.com"));
  assert.equal(dup.status, 409, "emails compare without case");
  const other = (await call(base, "POST", "/v1/customers", customer("alan@example.com"))).body;
  assert.equal((await call(base, "PATCH", `/v1/customers/${other.id}`, { email: "grace@example.com" })).status, 409);
  for (const bad of [customer("not-an-email"), customer("x@example.com", { country: "gb" }), customer("y@example.com", { country: "GBR" }), customer("z@example.com", { name: "" })]) {
    assert.equal((await call(base, "POST", "/v1/customers", bad)).status, 400, JSON.stringify(bad));
  }
  assert.equal((await call(base, "PATCH", `/v1/customers/${first.id}`, {})).status, 400);
});

test("REQ-004: customers filter by country and by name or email", async (t) => {
  const base = await start(t);
  const mk = async (email: string, over: object) => (await call(base, "POST", "/v1/customers", customer(email, over))).body.id;
  const a = await mk("ada@example.com", { name: "Ada Lovelace", country: "GB" });
  const b = await mk("grace@navy.example", { name: "Grace Hopper", country: "US" });
  const c = await mk("alan@example.com", { name: "Alan Turing", country: "GB" });
  const ids = async (q: string) => (await call(base, "GET", `/v1/customers${q}`)).body.items.map((x: any) => x.id);
  assert.deepEqual(await ids("?country=GB"), [a, c]);
  assert.deepEqual(await ids("?q=navy"), [b]);
  assert.deepEqual(await ids("?q=TURING"), [c]);
  assert.deepEqual(await ids("?q=example.com&country=GB&limit=1"), [a]);
  assert.equal((await call(base, "GET", "/v1/customers?country=gb")).status, 400);
});

test("REQ-005: each customer change publishes one event, and deletes carry the id only", async (t) => {
  const publisher = new MemoryPublisher();
  const base = await start(t, { publisher });
  const c = (await call(base, "POST", "/v1/customers", customer())).body;
  await call(base, "PATCH", `/v1/customers/${c.id}`, { name: "Ada Lovelace" });
  await call(base, "PATCH", `/v1/customers/${c.id}`, { name: "Ada King" });
  await call(base, "DELETE", `/v1/customers/${c.id}`);
  assert.deepEqual(publisher.events.map((e) => e.event.type), ["customer.created", "customer.updated", "customer.deleted"]);
  const [created, updated, deleted] = publisher.events.map((e) => e.event);
  assert.deepEqual(created.data, { customer: c });
  assert.deepEqual(updated.data.changed, ["name"]);
  assert.deepEqual(deleted.data, { id: c.id });
});
