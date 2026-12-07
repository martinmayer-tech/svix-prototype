// Starts the portal against a fake Svix, and drives it like a browser with a cookie jar.
import type { TestContext } from "node:test";
import { buildApp } from "../../src/app.ts";
import { startFakeSvix, type FakeSvix } from "../fake-svix.ts";

export const PASSWORDS = { "partner-a": "pass-a-123456", "partner-b": "pass-b-123456" };

export const EVENT_TYPES = [
  { name: "product.created", description: "A product was created.", schemas: { "1": { type: "object", properties: { type: { const: "product.created" } } } } },
  { name: "product.updated", description: "A product changed.", schemas: { "1": { type: "object", properties: { type: { const: "product.updated" } } } } },
  { name: "product.deleted", description: "A product was deleted.", schemas: { "1": { type: "object", properties: { type: { const: "product.deleted" } } } } },
];

export async function start(t: TestContext): Promise<{ base: string; svix: FakeSvix }> {
  const svix = await startFakeSvix(EVENT_TYPES);
  const app = await buildApp({
    partners: [{ id: "partner-a", name: "Partner A", password: PASSWORDS["partner-a"] }, { id: "partner-b", name: "Partner B", password: PASSWORDS["partner-b"] }],
    sessionSecret: "test-session-secret-0123456789abcdef",
    svix: { serverUrl: svix.url, token: "test-token" },
  });
  const base = await app.listen({ host: "127.0.0.1", port: 0 });
  t.after(async () => { await app.close(); await svix.close(); });
  return { base, svix };
}

// A tiny browser: it keeps cookies and does not follow redirects.
export class Browser {
  cookies = new Map<string, string>();
  readonly base: string;
  constructor(base: string) {
    this.base = base;
  }

  async request(method: string, path: string, form?: Record<string, string | string[]>) {
    const headers: Record<string, string> = {};
    if (this.cookies.size) headers.cookie = [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ");
    let body: string | undefined;
    if (form) {
      const params = new URLSearchParams();
      for (const [k, v] of Object.entries(form)) for (const one of [v].flat()) params.append(k, one);
      body = params.toString();
      headers["content-type"] = "application/x-www-form-urlencoded";
    }
    const res = await fetch(this.base + path, { method, headers, body, redirect: "manual" });
    for (const c of res.headers.getSetCookie()) {
      const [pair] = c.split(";");
      const [k, v] = [pair.slice(0, pair.indexOf("=")), pair.slice(pair.indexOf("=") + 1)];
      if (v === "" || /max-age=0/i.test(c)) this.cookies.delete(k);
      else this.cookies.set(k, v);
    }
    return { status: res.status, location: res.headers.get("location"), headers: res.headers, text: await res.text() };
  }

  get(path: string) { return this.request("GET", path); }
  post(path: string, form: Record<string, string | string[]>) { return this.request("POST", path, form); }

  // Reads the CSRF token from the last page's form.
  static csrf(html: string): string {
    const m = html.match(/name="csrf" value="([^"]+)"/);
    if (!m) throw new Error("no CSRF field on the page");
    return m[1];
  }

  async login(partner: keyof typeof PASSWORDS) {
    const page = await this.get("/login");
    return this.post("/login", { partner, password: PASSWORDS[partner], csrf: Browser.csrf(page.text) });
  }
}
