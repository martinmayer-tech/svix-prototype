// Svix application experiments (feature 0000009, REQ-004). Needs `npm run stack:up`.
import { test } from "node:test";
import assert from "node:assert/strict";
import { svix, tempApp, labId } from "../src/harness.ts";

test("E-010: app ids start app_, and the uid is optional", async (t) => {
  const r = await svix("/app", { method: "POST", body: { name: "No uid" } });
  t.after(() => svix(`/app/${r.body.id}`, { method: "DELETE" }));
  assert.equal(r.status, 201);
  assert.match(r.body.id, /^app_[A-Za-z0-9]{27}$/);
  assert.equal(r.body.uid, undefined);
  assert.deepEqual(Object.keys(r.body).sort(), ["createdAt", "id", "metadata", "name", "throttleRate", "updatedAt"]);
});

test("E-011: a duplicate uid gets 409, and get_if_exists returns the existing app unchanged", async (t) => {
  const app = await tempApp(t, { name: "First" });
  const dup = await svix("/app", { method: "POST", body: { name: "Second", uid: app.uid } });
  assert.equal(dup.status, 409);
  assert.deepEqual(dup.body, { code: "conflict", detail: "An application with that id or uid already exists" });
  const again = await svix("/app?get_if_exists=true", { method: "POST", body: { name: "Second", uid: app.uid } });
  assert.equal(again.status, 200);
  assert.equal(again.body.id, app.id);
  assert.equal(again.body.name, "First");
});

test("E-012: a uid matches [a-zA-Z0-9-_.], has at most 256 characters, and must not start app_", async (t) => {
  const make = (uid: string) => svix("/app", { method: "POST", body: { name: "Uid rule", uid } });
  for (const uid of ["has space", "a".repeat(257), "app_abc"]) assert.equal((await make(uid)).status, 422, uid);
  const ok = await make(`lab.${"a".repeat(240)}_-`);
  t.after(() => svix(`/app/${ok.body.id}`, { method: "DELETE" }));
  assert.equal(ok.status, 201);
});

test("E-013: get and delete work by id or uid, and a deleted app answers 404", async (t) => {
  const app = await tempApp(t);
  assert.equal((await svix(`/app/${app.uid}`)).body.id, app.id);
  const del = await svix(`/app/${app.uid}`, { method: "DELETE" });
  assert.equal(del.status, 204);
  assert.equal((await svix(`/app/${app.id}`)).status, 404);
});

test("E-014: PATCH changes the named fields, PUT replaces the whole app, and PUT on a missing app always creates one", async (t) => {
  const app = await tempApp(t, { name: "Before", metadata: { team: "a" }, throttleRate: 5 });
  const patched = await svix(`/app/${app.id}`, { method: "PATCH", body: { name: "Patched" } });
  assert.equal(patched.status, 200);
  assert.deepEqual([patched.body.name, patched.body.metadata, patched.body.throttleRate, patched.body.uid], ["Patched", { team: "a" }, 5, app.uid]);
  const put = await svix(`/app/${app.id}`, { method: "PUT", body: { name: "Put" } });
  assert.equal(put.status, 200);
  assert.deepEqual([put.body.name, put.body.metadata, put.body.throttleRate, put.body.uid], ["Put", {}, null, undefined], "PUT clears every field it does not name, the uid too");
  assert.equal((await svix(`/app/${app.uid}`)).status, 404);

  const uid = labId();
  const first = await svix(`/app/${uid}`, { method: "PUT", body: { name: "Upsert" } });
  const second = await svix(`/app/${uid}`, { method: "PUT", body: { name: "Upsert" } });
  for (const r of [first, second]) t.after(() => svix(`/app/${r.body.id}`, { method: "DELETE" }));
  assert.deepEqual([first.status, second.status], [201, 201]);
  assert.notEqual(first.body.id, second.body.id, "the path value does not become the uid, so each PUT makes a new app");

  const keyed = labId();
  const made = await svix(`/app/${keyed}`, { method: "PUT", body: { name: "Keyed", uid: keyed } });
  const again = await svix(`/app/${keyed}`, { method: "PUT", body: { name: "Keyed 2", uid: keyed } });
  t.after(() => svix(`/app/${made.body.id}`, { method: "DELETE" }));
  assert.deepEqual([made.status, again.status, again.body.id], [201, 200, made.body.id], "a uid in the body makes PUT an upsert");
});

test("E-015: metadata values must be strings, and rateLimit mirrors throttleRate", async (t) => {
  const app = await tempApp(t, { throttleRate: 7 });
  assert.equal(app.rateLimit, 7);
  const bad = await svix(`/app/${app.id}`, { method: "PATCH", body: { metadata: { n: 1 } } });
  assert.equal(bad.status, 422);
  const plain = await tempApp(t);
  assert.equal("rateLimit" in plain, false, "rateLimit shows only when set");
});

test("E-016: a repeated idempotency-key returns the first response", async (t) => {
  const key = labId("idem");
  const first = await svix("/app", { method: "POST", body: { name: "Idem A" }, headers: { "idempotency-key": key } });
  t.after(() => svix(`/app/${first.body.id}`, { method: "DELETE" }));
  const second = await svix("/app", { method: "POST", body: { name: "Idem B" }, headers: { "idempotency-key": key } });
  assert.equal(second.status, 201);
  assert.equal(second.body.id, first.body.id);
  assert.equal(second.body.name, "Idem A");
});

// Svix ids are KSUIDs: base62 of a 4-byte second count from 1400000000, then a 16-byte payload.
const ksuidSeconds = (id: string) => {
  const digits = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  let n = 0n;
  for (const ch of id.slice(id.indexOf("_") + 1)) n = n * 62n + BigInt(digits.indexOf(ch));
  return Number(n >> 128n) + 1_400_000_000;
};

test("E-017: lists cap limit at 250, sort by id, which starts with the creation second, and page with iterators", async (t) => {
  const made: string[] = [];
  for (let i = 0; i < 3; i++) made.push((await tempApp(t)).id);
  for (const id of made) assert.ok(Math.abs(ksuidSeconds(id) - Date.now() / 1000) < 60, "the id holds the creation second");
  assert.equal((await svix("/app?limit=251")).status, 422);
  const desc = (await svix("/app?limit=3&order=descending")).body.data.map((a: { id: string }) => a.id);
  assert.deepEqual(desc, [...made].sort().reverse(), "order follows the id, so apps made in one second may not keep their creation order");
  const page = await svix("/app?limit=2&order=descending");
  assert.deepEqual(Object.keys(page.body).sort(), ["data", "done", "iterator", "prevIterator"]);
  assert.equal(page.body.done, false);
  const next = await svix(`/app?limit=2&order=descending&iterator=${page.body.iterator}`);
  assert.equal(next.body.data[0].id, desc[2]);
  const asc = await svix("/app?limit=250");
  const dates = asc.body.data.map((a: { createdAt: string }) => a.createdAt);
  assert.deepEqual(dates, [...dates].sort(), "the default order is ascending");
  assert.equal((await svix("/app?iterator=zzz")).status, 422);
});

test("E-018: 401, 404, and 409 answer {code, detail}, and 422 answers a detail list", async () => {
  const missing = await svix(`/app/${labId()}`);
  assert.equal(missing.status, 404);
  assert.deepEqual(missing.body, { code: "not_found", detail: "Entity not found" });
  const invalid = await svix("/app", { method: "POST", body: { uid: "x" } });
  assert.equal(invalid.status, 422);
  assert.deepEqual(Object.keys(invalid.body.detail[0]).sort(), ["loc", "msg", "type"]);
  assert.equal(invalid.body.detail[0].type, "value_error.jsondecode");
});
