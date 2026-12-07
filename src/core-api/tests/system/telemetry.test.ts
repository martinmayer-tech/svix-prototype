// System test: core-api reports a route span, a correlated log, and a metric (REQ-003, AC-3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { startReceiver, spans, logRecords, metrics, attr } from "@svix-prototype/telemetry/testing";
import { product } from "./harness.ts";

const server = fileURLToPath(new URL("../../src/server.ts", import.meta.url));

function startCoreApi(env: Record<string, string>) {
  const child = spawn(process.execPath, ["--import", "@svix-prototype/telemetry/register", server], {
    cwd: fileURLToPath(new URL("../..", import.meta.url)),
    env: { ...process.env, PORT: "0", ...env },
    stdio: ["ignore", "pipe", "inherit"],
  });
  const base = new Promise<string>((resolve, reject) => {
    let out = "";
    child.stdout.on("data", (c: Buffer) => {
      out += c.toString();
      const m = out.match(/Server listening at (http:\/\/127\.0\.0\.1:\d+)/);
      if (m) resolve(m[1]);
    });
    child.once("exit", (code) => reject(new Error(`core-api exited with ${code}`)));
  });
  return { child, base };
}

test("a product create yields a route span, a correlated log, and the created counter", async (t) => {
  const receiver = await startReceiver();
  const { child, base } = startCoreApi({
    OTEL_EXPORTER_OTLP_ENDPOINT: receiver.endpoint,
    OTEL_METRIC_EXPORT_INTERVAL: "300",
    OTEL_BSP_SCHEDULE_DELAY: "100",
    OTEL_BLRP_SCHEDULE_DELAY: "100",
  });
  t.after(async () => { child.kill(); await receiver.close(); });
  const res = await fetch(`${await base}/v1/products`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(product("SKU-OTEL")),
  });
  assert.equal(res.status, 201);
  const created = () => metrics(receiver).find((m) => m.name === "products.created");
  await receiver.waitFor(() => spans(receiver).some((s) => attr(s.attributes, "http.route") === "/v1/products")
    && logRecords(receiver).length > 0 && created() !== undefined);
  const span = spans(receiver).find((s) => s.kind === 2 && attr(s.attributes, "http.route") === "/v1/products");
  assert.ok(span, "server span with the route");
  assert.equal(attr(span.resource.attributes, "service.name"), "core-api");
  assert.ok(logRecords(receiver).some((l) => l.traceId === span.traceId), "log with the trace id");
  const points = created().sum.dataPoints;
  assert.equal(Number(points[0].asInt ?? points[0].asDouble), 1);
});

test("core-api serves requests with no telemetry backend", async (t) => {
  const { child, base } = startCoreApi({ OTEL_EXPORTER_OTLP_ENDPOINT: "http://127.0.0.1:9" });
  t.after(() => child.kill());
  const res = await fetch(`${await base}/v1/products`);
  assert.equal(res.status, 200);
});
