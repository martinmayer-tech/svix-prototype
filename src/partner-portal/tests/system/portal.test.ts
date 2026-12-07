// REQ-001 portal sign-in and CSRF (feature 0000005, AC-1).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start, Browser, PASSWORDS } from "./harness.ts";

test("REQ-001: pages need a session and redirect to the sign-in page", async (t) => {
  const { base } = await start(t);
  const b = new Browser(base);
  for (const path of ["/", "/endpoints", "/endpoints/new", "/event-types"]) {
    const res = await b.get(path);
    assert.equal(res.status, 302, path);
    assert.equal(res.location, "/login", path);
  }
  const login = await b.get("/login");
  assert.equal(login.status, 200);
  assert.match(login.text, /<form[^>]+action="\/login"/);
  assert.equal((await b.get("/health")).status, 200);
});

test("REQ-001: a wrong password stays on the sign-in page, and a right one signs in", async (t) => {
  const { base } = await start(t);
  const b = new Browser(base);
  const page = await b.get("/login");
  const wrong = await b.post("/login", { partner: "partner-a", password: "nope", csrf: Browser.csrf(page.text) });
  assert.equal(wrong.status, 401);
  assert.match(wrong.text, /did not match/);
  assert.equal((await b.get("/endpoints")).status, 302);

  const ok = await b.login("partner-a");
  assert.equal(ok.status, 303);
  assert.equal(ok.location, "/endpoints");
  const session = [...b.cookies.keys()].find((k) => k === "portal_session");
  assert.ok(session, "session cookie set");
  const list = await b.get("/endpoints");
  assert.equal(list.status, 200);
  assert.match(list.text, /Partner A/);
});

test("REQ-001: the session cookie is HttpOnly and SameSite=Strict", async (t) => {
  const { base } = await start(t);
  const page = await fetch(`${base}/login`);
  const csrf = Browser.csrf(await page.text());
  const cookie = page.headers.getSetCookie().find((c) => c.startsWith("portal_pre="));
  const res = await fetch(`${base}/login`, {
    method: "POST", redirect: "manual",
    headers: { "content-type": "application/x-www-form-urlencoded", cookie: cookie?.split(";")[0] ?? "" },
    body: new URLSearchParams({ partner: "partner-a", password: PASSWORDS["partner-a"], csrf }).toString(),
  });
  const set = res.headers.getSetCookie().find((c) => c.startsWith("portal_session="));
  assert.ok(set);
  assert.match(set, /HttpOnly/i);
  assert.match(set, /SameSite=Strict/i);
  assert.match(set, /Max-Age=28800/i);
});

test("REQ-001: a POST without the right CSRF token gets 403", async (t) => {
  const { base } = await start(t);
  const b = new Browser(base);
  await b.get("/login");
  assert.equal((await b.post("/login", { partner: "partner-a", password: PASSWORDS["partner-a"] })).status, 403);
  await b.login("partner-a");
  assert.equal((await b.post("/logout", {})).status, 403);
  assert.equal((await b.post("/logout", { csrf: "forged" })).status, 403);
  const page = await b.get("/endpoints");
  const out = await b.post("/logout", { csrf: Browser.csrf(page.text) });
  assert.equal(out.status, 303);
  assert.equal((await b.get("/endpoints")).status, 302);
});

test("REQ-001: a tampered session cookie counts as signed out", async (t) => {
  const { base } = await start(t);
  const b = new Browser(base);
  await b.login("partner-a");
  const value = b.cookies.get("portal_session")!;
  b.cookies.set("portal_session", value.replace("partner-a", "partner-b"));
  assert.equal((await b.get("/endpoints")).status, 302);
});

test("REQ-001: every page sends a strict Content Security Policy and escapes text", async (t) => {
  const { base } = await start(t);
  const res = await fetch(`${base}/login?partner=%3Cscript%3E`);
  const csp = res.headers.get("content-security-policy") ?? "";
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /style-src 'self'/);
  assert.doesNotMatch(csp, /script-src/);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.doesNotMatch(await res.text(), /<script>/);
});
