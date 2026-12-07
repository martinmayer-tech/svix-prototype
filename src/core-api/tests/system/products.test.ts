// REQ-001 products CRUD (feature 0000001).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, call, product } from "./harness.ts";

test("REQ-001: create, read, update, and delete a product", async (t) => {
  const base = await start(t);
  const created = await call(base, "POST", "/v1/products", product());
  assert.equal(created.status, 201);
  assert.match(created.body.id, /^prd_[0-9a-z]{12}$/);
  assert.equal(created.headers.get("location"), `/v1/products/${created.body.id}`);
  assert.equal(created.body.createdAt, created.body.updatedAt);
  const id = created.body.id;

  const read = await call(base, "GET", `/v1/products/${id}`);
  assert.equal(read.status, 200);
  assert.deepEqual(read.body, created.body);

  const patched = await call(base, "PATCH", `/v1/products/${id}`, { priceMinor: 3999 });
  assert.equal(patched.status, 200);
  assert.equal(patched.body.priceMinor, 3999);
  assert.equal(patched.body.name, "Desk lamp");
  assert.ok(patched.body.updatedAt >= created.body.updatedAt);

  assert.equal((await call(base, "DELETE", `/v1/products/${id}`)).status, 204);
  assert.equal((await call(base, "GET", `/v1/products/${id}`)).status, 404);
  assert.equal((await call(base, "DELETE", `/v1/products/${id}`)).status, 404);
});

test("REQ-001: a duplicate sku returns 409", async (t) => {
  const base = await start(t);
  assert.equal((await call(base, "POST", "/v1/products", product("SKU-9"))).status, 201);
  const dup = await call(base, "POST", "/v1/products", product("SKU-9"));
  assert.equal(dup.status, 409);
  assert.equal(dup.body.status, 409);
});
