// REQ-001 categories, REQ-002 product links, and REQ-004 product filters (feature 0000007, AC-1, AC-2, AC-4).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, call, product } from "./harness.ts";
import { MemoryPublisher } from "../../src/events/publisher.ts";

const category = (slug = "lighting") => ({ name: "Lighting", slug, description: "Lamps and bulbs" });

test("REQ-001: create, read, list, update, and delete a category", async (t) => {
  const base = await start(t);
  const created = await call(base, "POST", "/v1/categories", category());
  assert.equal(created.status, 201);
  assert.match(created.body.id, /^cat_[0-9a-z]{12}$/);
  assert.equal(created.headers.get("location"), `/v1/categories/${created.body.id}`);
  const id = created.body.id;
  assert.deepEqual((await call(base, "GET", `/v1/categories/${id}`)).body, created.body);
  const list = await call(base, "GET", "/v1/categories");
  assert.deepEqual(list.body, { items: [created.body], nextCursor: null });
  const patched = await call(base, "PATCH", `/v1/categories/${id}`, { name: "Lights" });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.name, "Lights");
  assert.equal(patched.body.slug, "lighting");
  assert.equal((await call(base, "DELETE", `/v1/categories/${id}`)).status, 204);
  assert.equal((await call(base, "GET", `/v1/categories/${id}`)).status, 404);
});

test("REQ-001: a duplicate or bad slug is refused", async (t) => {
  const base = await start(t);
  assert.equal((await call(base, "POST", "/v1/categories", category("desk"))).status, 201);
  const dup = await call(base, "POST", "/v1/categories", category("desk"));
  assert.equal(dup.status, 409);
  assert.match(dup.body.detail, /slug desk/);
  for (const slug of ["Desk", "desk lamp", "-desk", ""]) {
    const bad = await call(base, "POST", "/v1/categories", category(slug));
    assert.equal(bad.status, 400, slug);
    assert.equal(bad.headers.get("content-type"), "application/problem+json; charset=utf-8");
  }
  assert.equal((await call(base, "POST", "/v1/categories", { ...category("x"), extra: 1 })).status, 400);
});

test("REQ-002: a product names a real category, and a used category stays", async (t) => {
  const base = await start(t);
  const cat = (await call(base, "POST", "/v1/categories", category())).body;
  const unknown = await call(base, "POST", "/v1/products", { ...product("SKU-X"), categoryId: "cat_000000000000" });
  assert.equal(unknown.status, 409);
  assert.match(unknown.body.detail, /No category cat_000000000000/);

  const p = await call(base, "POST", "/v1/products", { ...product("SKU-C"), categoryId: cat.id });
  assert.equal(p.status, 201);
  assert.equal(p.body.categoryId, cat.id);
  const inUse = await call(base, "DELETE", `/v1/categories/${cat.id}`);
  assert.equal(inUse.status, 409);
  assert.match(inUse.body.detail, /1 product/);

  assert.equal((await call(base, "PATCH", `/v1/products/${p.body.id}`, { categoryId: "cat_000000000000" })).status, 409);
  const unlinked = await call(base, "PATCH", `/v1/products/${p.body.id}`, { categoryId: null });
  assert.equal(unlinked.status, 200);
  assert.equal("categoryId" in unlinked.body, false);
  assert.equal((await call(base, "DELETE", `/v1/categories/${cat.id}`)).status, 204);
});

test("REQ-004: products filter by status, category, and name", async (t) => {
  const base = await start(t);
  const cat = (await call(base, "POST", "/v1/categories", category())).body;
  const mk = async (sku: string, over: object) => (await call(base, "POST", "/v1/products", { ...product(sku), ...over })).body.id;
  const a = await mk("A", { name: "Brass desk lamp", categoryId: cat.id });
  const b = await mk("B", { name: "Floor lamp", status: "draft", categoryId: cat.id });
  const c = await mk("C", { name: "Office chair" });
  const ids = async (q: string) => (await call(base, "GET", `/v1/products${q}`)).body.items.map((p: any) => p.id);
  assert.deepEqual(await ids(`?categoryId=${cat.id}`), [a, b]);
  assert.deepEqual(await ids("?status=active"), [a, c]);
  assert.deepEqual(await ids("?q=LAMP"), [a, b]);
  assert.deepEqual(await ids(`?q=lamp&status=draft&categoryId=${cat.id}`), [b]);
  const first = await call(base, "GET", "/v1/products?q=lamp&limit=1");
  assert.deepEqual(first.body.items.map((p: any) => p.id), [a]);
  const second = await call(base, "GET", `/v1/products?q=lamp&limit=1&cursor=${first.body.nextCursor}`);
  assert.deepEqual(second.body.items.map((p: any) => p.id), [b]);
  assert.equal(second.body.nextCursor, null);
  assert.equal((await call(base, "GET", "/v1/products?status=sold")).status, 400);
  assert.equal((await call(base, "GET", "/v1/products?colour=red")).status, 400);
  assert.deepEqual(await ids("?q=desk"), [a]);
  assert.deepEqual((await call(base, "GET", "/v1/categories?q=light")).body.items.map((x: any) => x.id), [cat.id]);
});

test("REQ-005: each category change publishes one event", async (t) => {
  const publisher = new MemoryPublisher();
  const base = await start(t, { publisher });
  const cat = (await call(base, "POST", "/v1/categories", category())).body;
  await call(base, "PATCH", `/v1/categories/${cat.id}`, { name: "Lighting" });
  await call(base, "PATCH", `/v1/categories/${cat.id}`, { name: "Lights" });
  await call(base, "DELETE", `/v1/categories/${cat.id}`);
  assert.deepEqual(publisher.events.map((e) => e.event.type), ["category.created", "category.updated", "category.deleted"]);
  assert.ok(publisher.events.every((e) => e.key === cat.id));
  const [c, u, d] = publisher.events.map((e) => e.event);
  assert.deepEqual(c.data, { category: cat });
  assert.deepEqual(u.data.changed, ["name"]);
  assert.deepEqual(d.data, { id: cat.id, slug: "lighting" });
});
