// Svix endpoint option experiments (feature 0000013, REQ-001 to REQ-005). Needs `npm run stack:up`.
// Portal tokens stay in memory. Assertions compare statuses, claim names, and booleans, so a failure prints none.
import { test } from "node:test";
import assert from "node:assert/strict";
import { svix, tempApp, capture, eventType, labId } from "../src/harness.ts";

const TYPE = "lab.ping";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function setup(t: { after(fn: () => unknown): void }, endpoint: Record<string, unknown> = {}) {
  await eventType(TYPE);
  const app = await tempApp(t);
  const c = await capture(t);
  const ep = await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: c.url, ...endpoint } });
  assert.equal(ep.status, 201, JSON.stringify(ep.body));
  const E = `/app/${app.id}/endpoint/${ep.body.id}`;
  const send = async (payload: unknown = {}) => (await svix(`/app/${app.id}/msg`, { method: "POST", body: { eventType: TYPE, payload } })).body;
  return { app, ep: ep.body, E, c, send };
}

test("E-052: endpoint create rules for uid, URL, metadata, throttleRate, and version", async (t) => {
  const { app, ep, c } = await setup(t, { uid: "ep-one", metadata: { team: "a" } });
  const make = async (body: Record<string, unknown>) => (await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: c.url, ...body } })).status;
  assert.equal(await make({ uid: "ep-one" }), 409, "a uid is unique per app");
  assert.equal((await svix(`/app/${app.id}/endpoint/ep-one`)).body.id, ep.id, "GET takes the uid");
  const ftp = await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: "ftp://example.com/x" } });
  assert.deepEqual([ftp.status, ftp.body.detail[0].msg], [422, "Endpoint URL schemes must be http or https"]);
  assert.deepEqual([await make({ metadata: { n: 1 } }), await make({ throttleRate: 0 })], [422, 422]);
  assert.deepEqual(Object.keys(ep).sort(), ["channels", "createdAt", "description", "disabled", "eventTypes", "filterTypes", "id", "metadata", "rateLimit", "throttleRate", "uid", "updatedAt", "url", "version"]);
  assert.match(ep.id, /^ep_/);
  assert.deepEqual([ep.version, ep.disabled, ep.description, ep.metadata], [1, false, "", { team: "a" }]);
});

test("E-053: custom headers reach the receiver, and GET hides Authorization under sensitive", async (t) => {
  const { E, c, send } = await setup(t);
  assert.deepEqual((await svix(`${E}/headers`)).body, { headers: {}, sensitive: [] });
  const put = await svix(`${E}/headers`, { method: "PUT", body: { headers: { "X-Lab": "one", Authorization: "Bearer fake-value" } } });
  assert.equal(put.status, 204);
  assert.deepEqual((await svix(`${E}/headers`)).body, { headers: { "X-Lab": "one" }, sensitive: ["Authorization"] });
  await send();
  const [d] = await c.waitFor(1);
  assert.equal(d.headers["x-lab"], "one");
  assert.equal(d.headers.authorization === "Bearer fake-value", true, "Svix still sends the hidden header");
});

test("E-054: Svix refuses custom headers with the svix- prefix, Content-Type, and User-Agent", async (t) => {
  const { E } = await setup(t);
  const put = (name: string) => svix(`${E}/headers`, { method: "PUT", body: { headers: { [name]: "x" } } });
  const msgs: string[] = [];
  for (const name of ["svix-id", "Content-Type", "User-Agent"]) {
    const r = await put(name);
    assert.equal(r.status, 422, name);
    msgs.push(r.body.detail[0].msg.split(" at line")[0]);
  }
  assert.deepEqual(msgs, ["headers: __all__: Header 'svix-id' starts with a forbidden prefix.", "headers: __all__: Header uses a forbidden key 'Content-Type'.", "headers: __all__: Header uses a forbidden key 'User-Agent'."]);
  assert.equal((await put("X-Allowed")).status, 204);
});

test("E-055: PATCH on headers adds a header, and a null value removes one", async (t) => {
  const { E, c, send } = await setup(t);
  await svix(`${E}/headers`, { method: "PUT", body: { headers: { "X-Keep": "k", "X-Drop": "d" } } });
  assert.equal((await svix(`${E}/headers`, { method: "PATCH", body: { headers: { "X-Drop": null, "X-New": "n" } } })).status, 204);
  assert.deepEqual((await svix(`${E}/headers`)).body.headers, { "X-Keep": "k", "X-New": "n" });
  await send();
  const [d] = await c.waitFor(1);
  assert.deepEqual([d.headers["x-keep"], d.headers["x-new"], d.headers["x-drop"]], ["k", "n", undefined]);
});

test("E-056: a disabled endpoint misses each message, and enabling it sends none of them", async (t) => {
  const { app, E, c, send } = await setup(t);
  const control = await capture(t);
  await svix(`/app/${app.id}/endpoint`, { method: "POST", body: { url: control.url } });
  const off = await svix(E, { method: "PATCH", body: { disabled: true } });
  assert.deepEqual([off.status, off.body.disabled], [200, true]);
  const missed = await send({ n: "missed" });
  await control.waitFor(1);
  const routed = (await svix(`/app/${app.id}/msg/${missed.id}/endpoint`)).body.data.map((e: { url: string }) => e.url);
  assert.deepEqual(routed, [control.url], "the message does not list the disabled endpoint");
  await svix(E, { method: "PATCH", body: { disabled: false } });
  await send({ n: "after" });
  await control.waitFor(2);
  const [d] = await c.waitFor(1);
  await sleep(1000);
  assert.equal(c.deliveries.length, 1);
  assert.equal(JSON.parse(d.body).n, "after");
});

test("E-057: the OSS server stores throttleRate as rateLimit too, but does not space a burst", async (t) => {
  const { ep, c, send } = await setup(t, { throttleRate: 1 });
  assert.deepEqual([ep.throttleRate, ep.rateLimit], [1, 1]);
  for (let i = 0; i < 5; i++) await send({ n: i });
  const got = await c.waitFor(5);
  const span = got[4].at - got[0].at;
  assert.ok(span < 1000, `five deliveries at 1 per second took ${span} ms`);
});

test("E-058: PUT clears the endpoint fields it does not name but keeps custom headers, and PATCH changes only the named ones", async (t) => {
  const { E, c } = await setup(t, { uid: labId("ep"), description: "first", metadata: { k: "v" }, channels: ["blue"] });
  await svix(`${E}/headers`, { method: "PUT", body: { headers: { "X-Lab": "kept" } } });
  const put = await svix(E, { method: "PUT", body: { url: c.url } });
  assert.equal(put.status, 200);
  assert.deepEqual([put.body.description, put.body.uid, put.body.metadata, put.body.channels], ["", null, {}, null], "an endpoint shows a cleared uid as null, unlike an app");
  assert.deepEqual((await svix(`${E}/headers`)).body.headers, { "X-Lab": "kept" });
  const patch = await svix(E, { method: "PATCH", body: { description: "patched" } });
  assert.deepEqual([patch.body.description, patch.body.url], ["patched", c.url]);
  assert.equal((await svix(E, { method: "DELETE" })).status, 204);
  assert.equal((await svix(E)).status, 404);
});

test("E-059: send-example sends the first schema example, and needs a schema with examples", async (t) => {
  const { E, c } = await setup(t);
  const name = labId("ex");
  t.after(() => svix(`/event-type/${name}?expunge=true`, { method: "DELETE" }));
  await svix("/event-type", { method: "POST", body: { name, description: "d", schemas: { "1": { type: "object", examples: [{ hello: "world" }, { hello: "two" }] } } } });
  const r = await svix(`${E}/send-example`, { method: "POST", body: { eventType: name } });
  assert.deepEqual([r.status, r.body.eventType, r.body.payload], [200, name, {}], "the answer hides the payload");
  const [d] = await c.waitFor(1);
  assert.equal(d.body, '{"hello":"world"}');
  const none = await svix(`${E}/send-example`, { method: "POST", body: { eventType: TYPE } });
  assert.deepEqual([none.status, none.body], [400, { code: "invalid_scheme", detail: "Unable to generate example message from event-type schema" }]);
  assert.equal((await svix(`${E}/send-example`, { method: "POST", body: { eventType: labId("none") } })).status, 404);
});

const claims = (token: string) => JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString());

test("E-060: portal access answers a token and a docs URL, and the token names the app and lasts 672 h", async (t) => {
  const app = await tempApp(t);
  const r = await svix(`/auth/app-portal-access/${app.id}`, { method: "POST", body: {} });
  assert.equal(r.status, 200);
  assert.deepEqual(Object.keys(r.body).sort(), ["token", "url"]);
  assert.equal(r.body.url, "https://docs.svix.com/app-portal/oss", "the OSS server has no hosted portal");
  const c = claims(r.body.token);
  assert.deepEqual(Object.keys(c).sort(), ["exp", "iat", "iss", "nbf", "org", "sub"]);
  assert.equal(c.sub === app.id, true);
  assert.equal((c.exp - c.iat) / 3600, 672);
  assert.equal((await svix(`/auth/app-portal-access/${labId()}`, { method: "POST", body: {} })).status, 404);
});

test("E-061: a portal token reads its own app and creates endpoints, but gets 403 on the app list and 404 on another app", async (t) => {
  const app = await tempApp(t);
  const other = await tempApp(t);
  const token = (await svix(`/auth/app-portal-access/${app.id}`, { method: "POST", body: {} })).body.token as string;
  const as = async (path: string, method = "GET", body?: unknown) => (await svix(path, { method, body, token })).status;
  assert.equal(await as(`/app/${app.id}`), 200);
  assert.equal(await as(`/app/${app.id}/endpoint`), 200);
  assert.equal(await as(`/app/${app.id}/endpoint`, "POST", { url: "https://example.com/portal" }), 201);
  assert.equal(await as("/event-type"), 200, "event types are readable");
  assert.equal(await as("/app"), 403);
  assert.equal(await as(`/app/${other.id}`), 404, "another app looks missing");
});

test("E-062: /auth/logout answers 501 in the OSS server, so a portal token stays valid until it expires", async (t) => {
  const app = await tempApp(t);
  const token = (await svix(`/auth/app-portal-access/${app.id}`, { method: "POST", body: {} })).body.token as string;
  const out = await svix("/auth/logout", { method: "POST", token });
  assert.deepEqual([out.status, out.body], [501, { code: "not_implemented", detail: "This API endpoint is not yet implemented." }]);
  assert.equal((await svix(`/app/${app.id}`, { token })).status, 200);
});
