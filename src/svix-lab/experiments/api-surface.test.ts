// Svix API surface experiments (feature 0000009, REQ-002). Needs `npm run stack:up`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { svix, svixCli } from "../src/harness.ts";

test("E-001: /health reports the database, queue, and cache, and /health/ping answers 204", async () => {
  const health = await svix("/health", { token: null });
  assert.equal(health.status, 200);
  assert.deepEqual(health.body, { database: { status: "ok" }, queue: { status: "ok" }, cache: { status: "ok" } });
  const ping = await svix("/health/ping", { token: null });
  assert.equal(ping.status, 204);
});

test("E-002: the server runs 1.105.0 and its OpenAPI spec lists 27 routes at API version 1.1.1", async () => {
  const version = svixCli(["--version"]);
  assert.equal(version.trim(), "svix-server 1.105.0");
  const spec = await svix("/openapi.json", { token: null });
  assert.equal(spec.status, 200);
  assert.equal(spec.body.info.version, "1.1.1");
  assert.equal(Object.keys(spec.body.paths).length, 27);
  assert.ok(spec.body.paths["/api/v1/app/{app_id}/endpoint/{endpoint_id}/secret/rotate"]);
  assert.equal(spec.body.paths["/api/v1/transformation-template"], undefined, "no transformation routes on the self-hosted server");
});
