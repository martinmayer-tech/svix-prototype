// Svix delivery and retry experiments (feature 0000011, REQ-002 to REQ-005). Needs `npm run stack:up`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { svix, tempApp, capture, eventType, labId, type Plan } from "../src/harness.ts";

const TYPE = "lab.ping";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function until<T>(read: () => Promise<T | undefined | false>, timeoutMs = 15_000): Promise<T> {
  const end = Date.now() + timeoutMs;
  for (;;) {
    const v = await read();
    if (v) return v;
    if (Date.now() > end) throw new Error(`timed out after ${timeoutMs} ms`);
    await sleep(200);
  }
}

// Makes an app with one endpoint that answers by plan.
async function setup(t: { after(fn: () => unknown): void }, plan: Plan) {
  await eventType(TYPE);
  const app = await tempApp(t);
  const c = await capture(t, plan);
  const ep = (await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: c.url } })).body;
  const send = async (payload: unknown = { n: 1 }, extra: Record<string, unknown> = {}) =>
    (await svix(`/app/${app.id}/msg`, { method: "POST", body: { eventType: TYPE, payload, ...extra } })).body;
  const attempts = async () => (await svix(`/app/${app.id}/attempt/endpoint/${ep.id}`)).body.data as Record<string, any>[];
  return { app, ep, c, send, attempts };
}

test("E-029: any 2xx answer counts as success", async (t) => {
  for (const code of [200, 202, 204]) {
    const { c, send, attempts } = await setup(t, code);
    await send();
    await c.waitFor(1);
    const [a] = await until(async () => (await attempts()).length === 1 && attempts());
    assert.deepEqual([a.status, a.responseStatusCode], [0, code], `answer ${code}`);
  }
});

test("E-030: 4xx and 5xx answers both fail and get a retry", async (t) => {
  for (const code of [400, 500]) {
    const { c, send, attempts } = await setup(t, code);
    await send();
    await c.waitFor(2, 15_000);
    const list = await until(async () => (await attempts()).length >= 2 && attempts());
    assert.deepEqual(list.map((a) => [a.status, a.responseStatusCode]).slice(0, 2), [[2, code], [2, code]], `answer ${code}`);
  }
});

test("E-031: Svix does not follow a redirect, and records it as a failure", async (t) => {
  const { c, send, attempts } = await setup(t, () => ({ status: 301, location: "/moved" }));
  await send();
  await c.waitFor(1);
  const [a] = await until(async () => (await attempts()).length >= 1 && attempts());
  assert.deepEqual([a.status, a.responseStatusCode], [2, 301]);
  assert.equal(c.deliveries.every((d) => d.headers["svix-id"]), true);
  assert.equal(c.deliveries.length, 1, "no request reached the redirect target");
});

test("E-032: the first retry comes about 5 s after a failure, and the next one about 5 min later", async (t) => {
  const { app, ep, c, send, attempts } = await setup(t, 500);
  const msg = await send();
  const [first, second] = await c.waitFor(2, 15_000);
  const gap = (second.at - first.at) / 1000;
  assert.ok(gap >= 3 && gap <= 10, `first retry after ${gap} s`);
  await until(async () => (await attempts()).length >= 2);
  const row = await until(async () => {
    const r = (await svix(`/app/${app.id}/msg/${msg.id}/endpoint`)).body.data.find((e: { id: string }) => e.id === ep.id);
    return r?.nextAttempt && Date.parse(r.nextAttempt) - second.at > 60_000 && r;
  });
  const next = (Date.parse(row.nextAttempt) - second.at) / 60_000;
  assert.ok(next >= 4 && next <= 6, `second retry after ${next} min`);
});

test("E-033: a success on a retry ends the retries", async (t) => {
  const { c, send, attempts } = await setup(t, (i) => (i === 0 ? 400 : 200));
  await send();
  await c.waitFor(2, 15_000);
  await sleep(8000);
  assert.equal(c.deliveries.length, 2);
  const list = await attempts();
  assert.deepEqual(list.map((a) => a.status), [0, 2], "newest first: the success, then the failure");
});

test("E-034: a request that hangs fails after 30 s with status code 0", async (t) => {
  const { c, send, attempts } = await setup(t, () => ({ status: 200, delayMs: 45_000 }));
  await send();
  await c.waitFor(1);
  const [a] = await until(async () => (await attempts()).length >= 1 && attempts(), 40_000);
  assert.deepEqual([a.status, a.responseStatusCode, a.response], [2, 0, "request timed out"]);
  assert.ok(a.responseDurationMs >= 29_000 && a.responseDurationMs <= 31_000, `${a.responseDurationMs} ms`);
});

test("E-035: an attempt records the answer, its timing, and a scheduled trigger", async (t) => {
  const { app, ep, c, send, attempts } = await setup(t, 503);
  const msg = await send();
  await c.waitFor(1);
  const [a] = await until(async () => (await attempts()).length >= 1 && attempts());
  assert.deepEqual(Object.keys(a).sort(), ["endpointId", "id", "msgId", "response", "responseDurationMs", "responseStatusCode", "status", "statusText", "timestamp", "triggerType", "url"]);
  assert.match(a.id, /^atmpt_/);
  assert.deepEqual([a.msgId, a.endpointId, a.url, a.response, a.triggerType], [msg.id, ep.id, c.url, "lab answer 503", 0]);
  const byMsg = (await svix(`/app/${app.id}/attempt/msg/${msg.id}`)).body.data;
  assert.equal(byMsg[0].id, a.id, "the same attempt lists by message");
});

test("E-036: resend answers 202, adds a manual attempt, and keeps the svix-id", async (t) => {
  const { app, ep, c, send, attempts } = await setup(t, 204);
  const msg = await send();
  await c.waitFor(1);
  const r = await svix(`/app/${app.id}/msg/${msg.id}/endpoint/${ep.id}/resend`, { method: "POST" });
  assert.equal(r.status, 202);
  const [again] = (await c.waitFor(2)).slice(1);
  assert.equal(again.headers["svix-id"], msg.id);
  const list = await until(async () => (await attempts()).length >= 2 && attempts());
  // The manual attempt (triggerType 1) is newer, but both can share one KSUID second, so check the set and the id order.
  assert.deepEqual(list.map((a) => [a.status, a.triggerType]).sort(), [[0, 0], [0, 1]]);
  assert.deepEqual(list.map((a) => a.id), list.map((a) => a.id as string).sort().reverse(), "the list sorts by id, highest first");
});

test("E-037: recover resends each failed message since a time as manual attempts, through a background task", async (t) => {
  let healthy = false;
  const { app, ep, c, send, attempts } = await setup(t, () => (healthy ? 204 : 503));
  const since = new Date(Date.now() - 1000).toISOString();
  const m1 = await send({ n: 1 });
  const m2 = await send({ n: 2 });
  await c.waitFor(2);
  healthy = true;
  const r = await svix(`/app/${app.id}/endpoint/${ep.id}/recover`, { method: "POST", body: { since } });
  assert.equal(r.status, 202);
  assert.match(r.body.id, /^qtask_/);
  assert.deepEqual([r.body.task, r.body.status], ["endpoint.recover", "running"]);
  const manual = await until(async () => {
    const ok = (await attempts()).filter((a) => a.triggerType === 1 && a.status === 0);
    return ok.length >= 2 && ok;
  });
  assert.deepEqual(manual.map((a) => a.msgId).sort(), [m1.id, m2.id].sort());
});

test("E-038: each message lists its status per endpoint, and stats count attempts by status", async (t) => {
  const { app, ep, c, send } = await setup(t, 500);
  const msg = await send();
  await c.waitFor(1);
  const row = await until(async () => (await svix(`/app/${app.id}/msg/${msg.id}/endpoint`)).body.data.find((e: { status: number }) => e.status === 2));
  assert.equal(row.id, ep.id);
  assert.ok(row.nextAttempt, "a failed delivery shows its next attempt");
  const stats = (await svix(`/app/${app.id}/endpoint/${ep.id}/stats`)).body;
  assert.deepEqual(Object.keys(stats).sort(), ["canceled", "fail", "pending", "sending", "success"]);
  assert.ok(stats.fail >= 1);
});

test("E-039: a message holds id, eventId, eventType, payload, channels, and timestamp", async (t) => {
  const { send } = await setup(t, 204);
  const eventId = labId("evt");
  const msg = await send({ shape: true }, { eventId });
  assert.deepEqual(Object.keys(msg).sort(), ["channels", "eventId", "eventType", "id", "payload", "timestamp"]);
  assert.deepEqual([msg.eventId, msg.eventType, msg.payload], [eventId, TYPE, { shape: true }]);
  assert.match(msg.id, /^msg_/);
});
