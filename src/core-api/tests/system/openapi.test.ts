// REQ-002 OpenAPI spec (feature 0000001).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, call } from "./harness.ts";

const ROUTES: Array<[string, string]> = [
  ["/v1/products", "post"], ["/v1/products", "get"],
  ["/v1/products/{id}", "get"], ["/v1/products/{id}", "patch"], ["/v1/products/{id}", "delete"],
];

test("REQ-002: /openapi.json is OpenAPI 3.1 and lists every route", async (t) => {
  const base = await start(t);
  const res = await call(base, "GET", "/openapi.json");
  assert.equal(res.status, 200);
  const spec = res.body;
  assert.match(spec.openapi, /^3\.1\./);
  assert.equal(spec.info.title, "Core API");
  for (const [path, method] of ROUTES) {
    const op = spec.paths?.[path]?.[method];
    assert.ok(op, `${method.toUpperCase()} ${path} is in the spec`);
    assert.ok(op.operationId, `${method} ${path} has an operationId`);
    assert.ok(op.responses, `${method} ${path} has responses`);
  }
  assert.ok(spec.paths["/v1/products"].post.requestBody, "create has a request body");
  assert.ok(spec.components.schemas.Product, "Product is a named schema");
  assert.ok(spec.components.schemas.Problem, "Problem is a named schema");
  assert.equal(spec.paths["/health"], undefined, "health stays out of the partner spec");
});

test("REQ-003 (0000004): the spec lists each webhook with its payload schema", async (t) => {
  const { eventTypes } = await import("../../src/events/schemas.ts");
  const base = await start(t);
  const spec = (await call(base, "GET", "/openapi.json")).body;
  assert.deepEqual(Object.keys(spec.webhooks ?? {}).sort(), Object.keys(eventTypes).sort());
  for (const [name, def] of Object.entries(eventTypes)) {
    const op = spec.webhooks[name].post;
    assert.ok(op.operationId, `${name} has an operationId`);
    assert.equal(op.description, def.description);
    assert.deepEqual(op.requestBody.content["application/json"].schema, JSON.parse(JSON.stringify(def.schema)));
    assert.ok(op.responses["2XX"], `${name} documents a 2XX answer`);
  }
});
