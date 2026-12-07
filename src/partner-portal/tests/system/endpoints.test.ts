// REQ-002 endpoint management and REQ-003 event type catalogue (feature 0000005, AC-2 and AC-3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, Browser } from "./harness.ts";

async function signedIn(t: any, partner: "partner-a" | "partner-b" = "partner-a") {
  const env = await start(t);
  const b = new Browser(env.base);
  await b.login(partner);
  return { ...env, b };
}

async function addEndpoint(b: Browser, form: Record<string, string | string[]>) {
  const page = await b.get("/endpoints/new");
  return b.post("/endpoints", { csrf: Browser.csrf(page.text), ...form });
}

test("REQ-002: each auth option stores the right header and metadata in Svix", async (t) => {
  const { b, svix } = await signedIn(t);
  const cases: [string, string, Record<string, string>][] = [
    ["none", "", {}],
    ["bearer", "tok-123", { Authorization: "Bearer tok-123" }],
    ["api-key", "key-456", { "X-Api-Key": "key-456" }],
    ["basic", "user:pa ss", { Authorization: `Basic ${Buffer.from("user:pa ss").toString("base64")}` }],
  ];
  for (const [authMode, credential, header] of cases) {
    const res = await addEndpoint(b, {
      url: `https://partner.example/${authMode}`, description: `With ${authMode}`,
      eventTypes: ["product.created", "product.deleted"], authMode, credential,
    });
    assert.equal(res.status, 303, authMode);
    assert.match(res.location ?? "", /^\/endpoints\/ep_/);
    const stored = [...svix.endpoints.values()].find((e) => e.url === `https://partner.example/${authMode}`)!;
    assert.deepEqual(stored.eventTypes, ["product.created", "product.deleted"]);
    assert.deepEqual(stored.metadata, { authMode });
    assert.deepEqual(stored.headers, header);
    assert.equal(stored.description, `With ${authMode}`);
  }
  const list = await b.get("/endpoints");
  for (const mode of ["none", "bearer", "api-key", "basic"]) assert.match(list.text, new RegExp(`https://partner.example/${mode}`));
  assert.doesNotMatch(list.text, /tok-123|key-456|pa ss/, "the list shows no credential");
});

test("REQ-002: the endpoint page shows the signing secret and the attempts", async (t) => {
  const { b, svix } = await signedIn(t);
  const res = await addEndpoint(b, { url: "https://partner.example/hook", description: "", eventTypes: "product.created", authMode: "bearer", credential: "tok-1" });
  const id = res.location!.split("/").pop()!;
  svix.attempts.set(id, [{ id: "atmpt_1", msgId: "msg_1", endpointId: id, url: "https://partner.example/hook", response: "", responseStatusCode: 204, status: 0, timestamp: new Date().toISOString(), triggerType: 0, responseDurationMs: 12 }]);
  const detail = await b.get(`/endpoints/${id}`);
  assert.equal(detail.status, 200);
  assert.ok(detail.text.includes(svix.endpoints.get(id)!.secret), "shows the signing secret");
  assert.match(detail.text, /bearer/);
  assert.match(detail.text, /product\.created/);
  assert.match(detail.text, /204/);
  assert.match(detail.text, /Succeeded/);
  assert.doesNotMatch(detail.text, /tok-1/, "the page never shows the credential");
});

test("REQ-002: bad input shows the form again with 400", async (t) => {
  const { b, svix } = await signedIn(t);
  const bad: Record<string, string | string[]>[] = [
    { url: "ftp://partner.example/x", eventTypes: "product.created", authMode: "none" },
    { url: "not a url", eventTypes: "product.created", authMode: "none" },
    { url: "https://partner.example/x", authMode: "none" },
    { url: "https://partner.example/x", eventTypes: "order.created", authMode: "none" },
    { url: "https://partner.example/x", eventTypes: "product.created", authMode: "bearer", credential: "" },
    { url: "https://partner.example/x", eventTypes: "product.created", authMode: "basic", credential: "no-colon" },
    { url: "https://partner.example/x", eventTypes: "product.created", authMode: "magic", credential: "x" },
  ];
  for (const form of bad) {
    const res = await addEndpoint(b, { description: "", ...form });
    assert.equal(res.status, 400, JSON.stringify(form));
    assert.match(res.text, /role="alert"/);
    assert.match(res.text, /<form[^>]+action="\/endpoints"/);
  }
  assert.equal(svix.endpoints.size, 0);
});

test("REQ-002: delete removes the endpoint", async (t) => {
  const { b, svix } = await signedIn(t);
  const res = await addEndpoint(b, { url: "https://partner.example/gone", description: "", eventTypes: "product.created", authMode: "none" });
  const id = res.location!.split("/").pop()!;
  const detail = await b.get(`/endpoints/${id}`);
  const del = await b.post(`/endpoints/${id}/delete`, { csrf: Browser.csrf(detail.text) });
  assert.equal(del.status, 303);
  assert.equal(del.location, "/endpoints");
  assert.equal(svix.endpoints.size, 0);
});

test("REQ-002: a partner cannot see or delete another partner's endpoint", async (t) => {
  const { base, svix } = await start(t);
  const a = new Browser(base);
  await a.login("partner-a");
  const res = await addEndpoint(a, { url: "https://a.example/hook", description: "", eventTypes: "product.created", authMode: "none" });
  const id = res.location!.split("/").pop()!;

  const other = new Browser(base);
  await other.login("partner-b");
  assert.equal((await other.get(`/endpoints/${id}`)).status, 404);
  const list = await other.get("/endpoints");
  assert.doesNotMatch(list.text, /a\.example/);
  assert.equal((await other.post(`/endpoints/${id}/delete`, { csrf: Browser.csrf(list.text) })).status, 404);
  assert.equal(svix.endpoints.size, 1);
});

test("REQ-003: the catalogue shows each event type with its schema", async (t) => {
  const { b } = await signedIn(t);
  const res = await b.get("/event-types");
  assert.equal(res.status, 200);
  for (const name of ["product.created", "product.updated", "product.deleted"]) {
    assert.match(res.text, new RegExp(`<h2 id="et-${name.replace(".", "\\.")}">${name.replace(".", "\\.")}</h2>`));
  }
  assert.match(res.text, /&quot;const&quot;: &quot;product\.created&quot;/);
  const form = await b.get("/endpoints/new");
  for (const name of ["product.created", "product.updated", "product.deleted"]) assert.match(form.text, new RegExp(`value="${name.replace(".", "\\.")}"`));
});
