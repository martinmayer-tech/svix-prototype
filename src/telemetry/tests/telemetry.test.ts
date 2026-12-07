// System test for the telemetry package (REQ-002, AC-2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { fileURLToPath } from "node:url";
import { startReceiver, spans, logRecords, metrics, attr } from "../src/testing/otlp-receiver.ts";

const fixture = fileURLToPath(new URL("./fixtures/service.ts", import.meta.url));

function startService(env: Record<string, string>) {
  const child = fork(fixture, {
    execArgv: ["--import", "@svix-prototype/telemetry/register"],
    env: { ...process.env, ...env },
    stdio: ["ignore", "ignore", "inherit", "ipc"],
  });
  const port = new Promise<number>((resolve, reject) => {
    child.once("message", (m: any) => resolve(m.port));
    child.once("exit", (code) => reject(new Error(`service exited with ${code}`)));
  });
  return { child, port };
}

test("a service with the package exports all three signals", async (t) => {
  const receiver = await startReceiver();
  const { child, port } = startService({
    OTEL_SERVICE_NAME: "fixture",
    OTEL_EXPORTER_OTLP_ENDPOINT: receiver.endpoint,
    OTEL_EXPORTER_OTLP_HEADERS: "Authorization=Basic%20dGVzdDp0ZXN0",
    OTEL_METRIC_EXPORT_INTERVAL: "300",
    OTEL_BSP_SCHEDULE_DELAY: "100",
    OTEL_BLRP_SCHEDULE_DELAY: "100",
  });
  t.after(async () => { child.kill(); await receiver.close(); });
  const res = await fetch(`http://127.0.0.1:${await port}/hello`);
  assert.equal(res.status, 200);
  await receiver.waitFor(() => spans(receiver).length > 0 && logRecords(receiver).length > 0 && metrics(receiver).length > 0);
  const span = spans(receiver).find((s) => s.kind === 2);
  assert.ok(span, "server span");
  assert.equal(attr(span.resource.attributes, "service.name"), "fixture");
  const log = logRecords(receiver).find((l) => l.body?.stringValue === "fixture request");
  assert.ok(log, "log record");
  assert.equal(log.traceId, span.traceId);
  assert.ok(metrics(receiver).some((m) => m.name === "http.server.request.duration"));
  assert.equal(receiver.headers[0].authorization, "Basic dGVzdDp0ZXN0");
});

test("OTEL_SDK_DISABLED stops all export", async (t) => {
  const receiver = await startReceiver();
  const { child, port } = startService({
    OTEL_SDK_DISABLED: "true",
    OTEL_EXPORTER_OTLP_ENDPOINT: receiver.endpoint,
    OTEL_METRIC_EXPORT_INTERVAL: "300",
    OTEL_BSP_SCHEDULE_DELAY: "100",
  });
  t.after(async () => { child.kill(); await receiver.close(); });
  const res = await fetch(`http://127.0.0.1:${await port}/hello`);
  assert.equal(res.status, 200);
  await new Promise((r) => setTimeout(r, 1000));
  assert.equal(receiver.bodies.traces.length + receiver.bodies.metrics.length + receiver.bodies.logs.length, 0);
});
