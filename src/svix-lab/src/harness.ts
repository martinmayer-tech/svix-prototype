// Lab harness for live Svix experiments (feature 0000009, REQ-001).
// It never prints a token, a secret, or an auth header.
import { existsSync, readFileSync } from "node:fs";
import { createHmac, randomBytes } from "node:crypto";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

export const root = fileURLToPath(new URL("../../..", import.meta.url));

// The default org of a self-hosted Svix server, as `svix-server jwt generate` uses.
export const DEFAULT_ORG = "org_23rb8YdGqMT0qIzpgGwdXfHirMu";

// Reads .env.local and lets the process environment win.
export function labEnv(): Record<string, string> {
  const file = `${root}.env.local`;
  const fromFile = existsSync(file)
    ? Object.fromEntries(
        readFileSync(file, "utf8").split("\n").filter((l) => l.includes("=")).map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]),
      )
    : {};
  return { ...fromFile, ...(process.env as Record<string, string>) };
}

const part = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");

// Signs an HS256 JWT with the given claims. The secret defaults to the stack's SVIX_JWT_SECRET.
export function labToken(claims: Record<string, unknown>, secret = labEnv().SVIX_JWT_SECRET, header: Record<string, unknown> = { alg: "HS256", typ: "JWT" }): string {
  const body = `${part(header)}.${part(claims)}`;
  return `${body}.${createHmac("sha256", secret).update(body).digest("base64url")}`;
}

export const now = () => Math.floor(Date.now() / 1000);

// A token for the default org with no expiry.
export const orgToken = (org = DEFAULT_ORG) => labToken({ iat: now(), sub: org });

export const labId = (prefix = "lab") => `${prefix}-${randomBytes(6).toString("hex")}`;

export interface Reply<T = any> {
  status: number;
  headers: Headers;
  body: T;
}

export interface CallInit {
  method?: string;
  body?: unknown;
  // A bearer token. Undefined uses a default-org token. Null sends no auth header.
  token?: string | null;
  headers?: Record<string, string>;
  // The server root. Defaults to SVIX_SERVER_URL.
  base?: string;
}

// Makes a raw call to the Svix REST API under /api/v1 and parses any JSON reply.
export async function svix<T = any>(path: string, init: CallInit = {}): Promise<Reply<T>> {
  const base = init.base ?? labEnv().SVIX_SERVER_URL ?? "http://localhost:8071";
  const headers: Record<string, string> = { ...(init.headers ?? {}) };
  const token = init.token === undefined ? orgToken() : init.token;
  if (token !== null) headers.authorization = `Bearer ${token}`;
  if (init.body !== undefined) headers["content-type"] = "application/json";
  const res = await fetch(`${base}/api/v1${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const text = await res.text();
  let body: any;
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }
  return { status: res.status, headers: res.headers, body };
}

export interface App {
  id: string;
  uid?: string;
  name: string;
  [key: string]: unknown;
}

// Creates an app with a unique lab uid and deletes it when the test ends.
export async function tempApp(t: { after(fn: () => unknown): void }, body: Record<string, unknown> = {}, token?: string): Promise<App> {
  const r = await svix<App>("/app", { method: "POST", body: { name: "Lab app", uid: labId(), ...body }, token });
  if (r.status !== 201) throw new Error(`app create answered ${r.status}: ${JSON.stringify(r.body)}`);
  t.after(() => svix(`/app/${r.body.id}`, { method: "DELETE", token }));
  return r.body;
}

// Runs the svix-server CLI inside the stack's Svix container.
export function svixCli(args: string[]): string {
  return execFileSync("docker", ["compose", "-f", "deploy/compose.yaml", "--env-file", ".env.local", "exec", "-T", "svix", "svix-server", ...args], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 30_000 });
}

export interface Delivery {
  headers: Record<string, string>;
  body: string;
  at: number;
}

export interface Answer {
  status: number;
  delayMs?: number;
  location?: string;
}

// A fixed status, or a plan that answers request i (counted from 0).
export type Plan = number | ((i: number, d: Delivery) => number | Answer);

export interface Capture {
  // The URL that the Svix container reaches.
  url: string;
  deliveries: Delivery[];
  // The plan for the next requests.
  status: Plan;
  waitFor(n: number, timeoutMs?: number): Promise<Delivery[]>;
}

// Starts a server that records each request and answers by plan. It closes, with any open sockets, when the test ends.
export async function capture(t: { after(fn: () => unknown): void }, plan: Plan = 204): Promise<Capture> {
  const deliveries: Delivery[] = [];
  const state: Capture = {
    url: "",
    deliveries,
    status: plan,
    async waitFor(n, timeoutMs = 15_000) {
      const end = Date.now() + timeoutMs;
      while (deliveries.length < n) {
        if (Date.now() > end) throw new Error(`capture timed out with ${n - deliveries.length} more expected`);
        await new Promise((r) => setTimeout(r, 50));
      }
      return deliveries;
    },
  };
  const timers = new Set<NodeJS.Timeout>();
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const d: Delivery = { headers: req.headers as Record<string, string>, body, at: Date.now() };
      const i = deliveries.push(d) - 1;
      const raw = typeof state.status === "function" ? state.status(i, d) : state.status;
      const answer: Answer = typeof raw === "number" ? { status: raw } : raw;
      const reply = () => {
        res.statusCode = answer.status;
        if (answer.location) res.setHeader("location", answer.location);
        res.end(answer.status >= 400 ? `lab answer ${answer.status}` : "");
      };
      if (!answer.delayMs) return reply();
      const timer = setTimeout(() => {
        timers.delete(timer);
        reply();
      }, answer.delayMs);
      timers.add(timer);
    });
  });
  await new Promise<void>((resolve) => server.listen(0, "0.0.0.0", resolve));
  t.after(() => {
    for (const timer of timers) clearTimeout(timer);
    server.closeAllConnections();
    return new Promise((resolve) => server.close(resolve));
  });
  state.url = `http://host.docker.internal:${(server.address() as AddressInfo).port}/hook`;
  return state;
}

// Creates an event type if it is missing.
export async function eventType(name: string, body: Record<string, unknown> = {}): Promise<void> {
  const r = await svix("/event-type", { method: "POST", body: { name, description: `Lab type ${name}`, ...body } });
  if (r.status !== 201 && r.status !== 409) throw new Error(`event type ${name} answered ${r.status}`);
}
