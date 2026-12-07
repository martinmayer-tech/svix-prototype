// REQ-003 partner site files and headers (feature 0000006, AC-4).
import { test } from "node:test";
import assert from "node:assert/strict";
import { start } from "./harness.ts";

const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

test("REQ-003: the BFF serves the site files with a strict CSP", async (t) => {
  const { base } = await start(t);
  const files: [string, RegExp][] = [["/", /^text\/html/], ["/site.css", /^text\/css/], ["/app.js", /^text\/javascript/]];
  for (const [path, type] of files) {
    const res = await fetch(base + path);
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get("content-type") ?? "", type, path);
    assert.equal(res.headers.get("content-security-policy"), CSP, path);
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");
    assert.equal(res.headers.get("referrer-policy"), "no-referrer");
  }
  const api = await fetch(`${base}/api/partner`);
  assert.equal(api.headers.get("content-security-policy"), CSP);
  assert.equal(api.headers.get("cache-control"), "no-store");
});

test("REQ-003: the page loads one script module and has the landmarks the site fills", async (t) => {
  const { base } = await start(t);
  const html = await (await fetch(base)).text();
  assert.match(html, /<html lang="en-GB">/);
  assert.match(html, /<script type="module" src="\/app\.js"><\/script>/);
  assert.equal((html.match(/<script/g) ?? []).length, 1, "no inline script");
  assert.doesNotMatch(html, /\son[a-z]+=/i, "no inline event handler");
  for (const id of ["partner-name", "summary", "products", "feed", "alert", "announce"]) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(html, /id="alert"[^>]*role="alert"/);
  assert.match(html, /id="announce"[^>]*aria-live="polite"/);
});

test("REQ-003: the script builds the page with text only, never markup", async (t) => {
  const { base } = await start(t);
  const js = await (await fetch(`${base}/app.js`)).text();
  assert.doesNotMatch(js, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/);
  assert.match(js, /textContent/);
  assert.match(js, /\/api\/feed/);
  assert.match(js, /\/api\/products/);
  assert.match(js, /\/api\/summary/);
});

test("REQ-003: an unknown path gets a 404 problem body", async (t) => {
  const { base } = await start(t);
  const res = await fetch(`${base}/nope`);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).status, 404);
});
