// Svix routing experiments (feature 0000012, REQ-001 to REQ-004). Needs `npm run stack:up`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { svix, tempApp, capture, labId, type Capture } from "../src/harness.ts";

type T = { after(fn: () => unknown): void };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const tags = (c: Capture) => c.deliveries.map((d) => JSON.parse(d.body).t).sort();

// Makes an event type with a random name, and expunges it after the test.
async function tempType(t: T, body: Record<string, unknown> = {}) {
  const name = labId("et");
  const r = await svix("/event-type", { method: "POST", body: { name, description: "lab type", ...body } });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  t.after(() => svix(`/event-type/${name}?expunge=true`, { method: "DELETE" }));
  return name;
}

async function endpoint(appId: string, url: string, extra: Record<string, unknown> = {}) {
  const r = await svix(`/app/${appId}/endpoint`, { method: "POST", body: { url, ...extra } });
  assert.equal(r.status, 201, JSON.stringify(r.body));
  return r.body;
}

const post = (appId: string, body: Record<string, unknown>, headers: Record<string, string> = {}) =>
  svix(`/app/${appId}/msg`, { method: "POST", body, headers });

test("E-040: an event type needs a pattern name and a description, and a duplicate gets 409", async (t) => {
  const name = await tempType(t);
  const make = (body: Record<string, unknown>) => svix("/event-type", { method: "POST", body });
  const dup = await make({ name, description: "again" });
  assert.equal(dup.status, 409);
  assert.deepEqual(dup.body, { code: "event_type_exists", detail: "An event_type with this name already exists" });
  assert.equal((await make({ name: "has space", description: "d" })).status, 422);
  assert.equal((await make({ name: labId("et") })).status, 422, "no description");
  const got = (await svix(`/event-type/${name}`)).body;
  assert.deepEqual(Object.keys(got).sort(), ["archived", "createdAt", "deprecated", "description", "featureFlag", "name", "schemas", "updatedAt"]);
  assert.deepEqual([got.archived, got.deprecated, got.schemas, got.featureFlag], [false, false, null, null]);
});

test("E-041: PATCH changes the named fields, and PUT on a missing name creates the type", async (t) => {
  const name = await tempType(t);
  const patched = await svix(`/event-type/${name}`, { method: "PATCH", body: { deprecated: true } });
  assert.deepEqual([patched.status, patched.body.deprecated, patched.body.description], [200, true, "lab type"]);
  const fresh = labId("et");
  t.after(() => svix(`/event-type/${fresh}?expunge=true`, { method: "DELETE" }));
  const put = await svix(`/event-type/${fresh}`, { method: "PUT", body: { description: "made by put" } });
  assert.deepEqual([put.status, put.body.name], [201, fresh]);
});

test("E-042: Svix stores a schema but accepts a payload that breaks it, and accepts an unknown event type", async (t) => {
  const schema = { type: "object", required: ["t"], properties: { t: { type: "string" } } };
  const name = await tempType(t, { schemas: { "1": schema } });
  assert.deepEqual((await svix(`/event-type/${name}`)).body.schemas, { "1": schema });
  const app = await tempApp(t);
  const c = await capture(t);
  await endpoint(app.id, c.url);
  const bad = await post(app.id, { eventType: name, payload: { t: 5 } });
  assert.equal(bad.status, 202, "no schema check");
  const unknown = await post(app.id, { eventType: labId("never"), payload: { t: "x" } });
  assert.equal(unknown.status, 202, "no event type check");
  assert.equal((await c.waitFor(2)).length, 2, "an endpoint with no filter gets both");
});

test("E-043: an endpoint with eventTypes gets only those types, and the filter must name existing types", async (t) => {
  const [a, b] = [await tempType(t), await tempType(t)];
  const app = await tempApp(t);
  const all = await capture(t);
  const typed = await capture(t);
  await endpoint(app.id, all.url);
  const ep = await endpoint(app.id, typed.url, { eventTypes: [a] });
  assert.deepEqual([ep.eventTypes, ep.filterTypes], [[a], [a]], "the response echoes the list under both names");
  await post(app.id, { eventType: b, payload: { t: "b" } });
  await post(app.id, { eventType: a, payload: { t: "a" } });
  await all.waitFor(2);
  await typed.waitFor(1);
  await sleep(1000);
  assert.deepEqual(tags(typed), ["a"]);
  const bad = await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: typed.url, eventTypes: ["no.such.type"] } });
  assert.equal(bad.status, 422);
  assert.equal(bad.body.detail[0].msg, "The following event types don't exist: no.such.type");
  assert.equal((await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: typed.url, eventTypes: [] } })).status, 422);
  const alias = await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: typed.url, filterTypes: [a] } });
  assert.deepEqual([alias.status, alias.body.eventTypes], [201, [a]], "filterTypes works as an input alias");
});

test("E-044: a channel endpoint gets only messages that share a channel, within 5 per message and 10 per endpoint", async (t) => {
  const type = await tempType(t);
  const app = await tempApp(t);
  const all = await capture(t);
  const blue = await capture(t);
  await endpoint(app.id, all.url);
  await endpoint(app.id, blue.url, { channels: ["blue", "navy"] });
  await post(app.id, { eventType: type, payload: { t: "none" } });
  await post(app.id, { eventType: type, payload: { t: "red" }, channels: ["red"] });
  await post(app.id, { eventType: type, payload: { t: "navy" }, channels: ["red", "navy"] });
  await all.waitFor(3);
  await blue.waitFor(1);
  await sleep(1000);
  assert.deepEqual(tags(all), ["navy", "none", "red"]);
  assert.deepEqual(tags(blue), ["navy"], "a message with no channel skips a channel endpoint");
  const six = await post(app.id, { eventType: type, payload: {}, channels: ["a", "b", "c", "d", "e", "f"] });
  assert.equal(six.status, 422);
  const eleven = await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: all.url, channels: Array.from({ length: 11 }, (_, i) => `c${i}`) } });
  assert.equal(eleven.status, 422);
});

test("E-045: the message endpoint list shows only the endpoints a message routes to", async (t) => {
  const [a, b] = [await tempType(t), await tempType(t)];
  const app = await tempApp(t);
  const c = await capture(t);
  const all = await endpoint(app.id, c.url);
  const typed = await endpoint(app.id, c.url, { eventTypes: [a] });
  const msgA = (await post(app.id, { eventType: a, payload: { t: "a" } })).body;
  const msgB = (await post(app.id, { eventType: b, payload: { t: "b" } })).body;
  await c.waitFor(3);
  const routed = async (id: string) => (await svix(`/app/${app.id}/msg/${id}/endpoint`)).body.data.map((e: { id: string }) => e.id).sort();
  assert.deepEqual(await routed(msgA.id), [all.id, typed.id].sort());
  assert.deepEqual(await routed(msgB.id), [all.id]);
});

test("E-046: a repeated idempotency-key replays the first message, and a repeated eventId gets 409", async (t) => {
  const type = await tempType(t);
  const app = await tempApp(t);
  const key = labId("idem");
  const first = await post(app.id, { eventType: type, payload: { t: "first" } }, { "idempotency-key": key });
  const again = await post(app.id, { eventType: type, payload: { t: "second" } }, { "idempotency-key": key });
  assert.deepEqual([first.status, again.status, again.body.id, again.body.payload], [202, 202, first.body.id, { t: "first" }]);
  const eventId = labId("evt");
  const one = await post(app.id, { eventType: type, eventId, payload: { t: "one" } });
  const two = await post(app.id, { eventType: type, eventId, payload: { t: "two" } });
  assert.equal(one.status, 202);
  assert.deepEqual([two.status, two.body], [409, { code: "conflict", detail: "A conflict has occurred" }]);
  const byEventId = await svix(`/app/${app.id}/msg/${eventId}`);
  assert.deepEqual([byEventId.status, byEventId.body.id], [200, one.body.id], "GET takes the eventId in place of the msg id");
});

test("E-047: message lists filter by event type, channel, and time, and with_content=false hides the payload", async (t) => {
  const [a, b] = [await tempType(t), await tempType(t)];
  const app = await tempApp(t);
  const ida = (await post(app.id, { eventType: a, payload: { t: "a" } })).body.id as string;
  const idb = (await post(app.id, { eventType: b, payload: { t: "b" }, channels: ["blue"] })).body.id as string;
  const list = async (q: string) => (await svix(`/app/${app.id}/msg?${q}`)).body.data.map((m: { payload: { t?: string } }) => m.payload.t ?? "{}");
  // Lists sort by KSUID id, newest first. Two messages sent in one second keep no fixed order.
  const byId = idb > ida ? ["b", "a"] : ["a", "b"];
  assert.deepEqual(await list(""), byId, "the highest id first");
  assert.deepEqual(await list(`event_types=${a}`), ["a"]);
  assert.deepEqual(await list("channel=blue"), ["b"]);
  const later = encodeURIComponent(new Date(Date.now() + 2000).toISOString());
  assert.deepEqual([await list(`after=${later}`), await list(`before=${later}`)], [[], byId]);
  assert.deepEqual(await list("with_content=false"), ["{}", "{}"]);
  const hidden = (await post(app.id, { eventType: a, payload: { t: "kept" } }, {})).body;
  const lean = await svix(`/app/${app.id}/msg?with_content=false`, { method: "POST", body: { eventType: a, payload: { t: "lean" } } });
  assert.deepEqual(lean.body.payload, {}, "the answer omits the payload");
  assert.deepEqual((await svix(`/app/${app.id}/msg/${lean.body.id}`)).body.payload, { t: "lean" }, "Svix still stores it");
  assert.deepEqual((await svix(`/app/${app.id}/msg/${hidden.id}?with_content=false`)).body.payload, {});
});

test("E-048: the payload must be a JSON object, and payloadRetentionPeriod takes 5 to 90 days", async (t) => {
  const type = await tempType(t);
  const app = await tempApp(t);
  const send = (body: Record<string, unknown>) => post(app.id, { eventType: type, ...body }).then((r) => r.status);
  assert.deepEqual([await send({ payload: [1] }), await send({ payload: "text" })], [422, 422]);
  assert.deepEqual([await send({ payload: {}, payloadRetentionPeriod: 4 }), await send({ payload: {}, payloadRetentionPeriod: 5 }), await send({ payload: {}, payloadRetentionPeriod: 90 }), await send({ payload: {}, payloadRetentionPeriod: 91 })], [422, 202, 202, 422]);
});

test("E-049: content expunge replaces a message payload and an attempt response", async (t) => {
  const type = await tempType(t);
  const app = await tempApp(t);
  const c = await capture(t, () => ({ status: 200 }));
  await endpoint(app.id, c.url);
  const msg = (await post(app.id, { eventType: type, payload: { secret: "fake" } })).body;
  await c.waitFor(1);
  let attempt: { id: string } | undefined;
  for (let i = 0; i < 50 && !attempt; i++, await sleep(200)) attempt = (await svix(`/app/${app.id}/attempt/msg/${msg.id}`)).body.data[0];
  assert.ok(attempt);
  assert.equal((await svix(`/app/${app.id}/msg/${msg.id}/content`, { method: "DELETE" })).status, 204);
  assert.deepEqual((await svix(`/app/${app.id}/msg/${msg.id}`)).body.payload, { expired: true });
  const path = `/app/${app.id}/msg/${msg.id}/attempt/${attempt.id}`;
  assert.equal((await svix(`${path}/content`, { method: "DELETE" })).status, 204);
  assert.equal((await svix(path)).body.response, "EXPUNGED");
});

test("E-050: delete archives an event type, a new create restores it, and expunge removes it", async (t) => {
  const name = await tempType(t);
  const app = await tempApp(t);
  assert.equal((await svix(`/event-type/${name}`, { method: "DELETE" })).status, 204);
  assert.equal((await svix(`/event-type/${name}`)).body.archived, true);
  const listed = async (q: string) => (await svix(`/event-type?limit=250${q}`)).body.data.some((e: { name: string }) => e.name === name);
  assert.deepEqual([await listed(""), await listed("&include_archived=true")], [false, true]);
  assert.equal((await post(app.id, { eventType: name, payload: {} })).status, 202, "messages still flow");
  const ep = await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: "https://example.com/hook", eventTypes: [name] } });
  assert.equal(ep.status, 422, "a new filter cannot name an archived type");
  const back = await svix("/event-type", { method: "POST", body: { name, description: "back" } });
  assert.deepEqual([back.status, back.body.archived, back.body.description], [201, false, "back"]);
  assert.equal((await svix(`/event-type/${name}?expunge=true`, { method: "DELETE" })).status, 204);
  assert.equal((await svix(`/event-type/${name}`)).status, 404);
});

test("E-051: an application body on a message creates the app named in the path", async (t) => {
  const type = await tempType(t);
  const uid = labId();
  t.after(() => svix(`/app/${uid}`, { method: "DELETE" }));
  const r = await post(uid, { eventType: type, payload: {}, application: { name: "Inline", uid } });
  assert.equal(r.status, 202);
  const app = await svix(`/app/${uid}`);
  assert.deepEqual([app.status, app.body.name, app.body.uid], [200, "Inline", uid]);
  assert.equal((await post(labId(), { eventType: type, payload: {} })).status, 404, "without it, a missing app gets 404");
});
