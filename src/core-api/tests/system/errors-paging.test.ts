// REQ-003 problem details and paging (feature 0000001).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, call, product } from "./harness.ts";

test("REQ-003: lists page with limit and cursor", async (t) => {
  const base = await start(t);
  const ids: string[] = [];
  for (let i = 1; i <= 5; i++) ids.push((await call(base, "POST", "/v1/products", product(`SKU-${i}`))).body.id);

  const seen: string[] = [];
  let cursor: string | null = null;
  let pages = 0;
  do {
    const q: string = cursor ? `?limit=2&cursor=${encodeURIComponent(cursor)}` : "?limit=2";
    const page = await call(base, "GET", `/v1/products${q}`);
    assert.equal(page.status, 200);
    assert.ok(page.body.items.length <= 2);
    seen.push(...page.body.items.map((p: { id: string }) => p.id));
    cursor = page.body.nextCursor;
    pages++;
  } while (cursor);
  assert.equal(pages, 3);
  assert.deepEqual(seen, ids, "pages return each product once, in creation order");

  const empty = await call(base, "GET", "/v1/products?limit=2&cursor=" + encodeURIComponent(cursor ?? "bad"));
  assert.equal(empty.status, 400, "a malformed cursor is a bad request");
});

test("REQ-003: errors return problem details", async (t) => {
  const base = await start(t);
  const cases: Array<[string, string, unknown, number]> = [
    ["POST", "/v1/products", { ...product(), extra: true }, 400],
    ["POST", "/v1/products", { ...product(), currency: "pounds" }, 400],
    ["PATCH", "/v1/products/prd_unknown00000", { name: "x" }, 404],
    ["GET", "/v1/products?limit=0", undefined, 400],
    ["GET", "/v1/products?limit=101", undefined, 400],
    ["GET", "/v1/nothing", undefined, 404],
  ];
  for (const [method, path, body, status] of cases) {
    const res = await call(base, method, path, body);
    assert.equal(res.status, status, `${method} ${path}`);
    assert.equal(res.headers.get("content-type"), "application/problem+json; charset=utf-8", `${method} ${path}`);
    assert.equal(res.body.status, status);
    assert.equal(typeof res.body.title, "string");
    assert.equal(typeof res.body.type, "string");
  }
});
