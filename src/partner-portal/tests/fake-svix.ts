// A fake Svix server for portal tests. It keeps apps, endpoints, headers, attempts, and event types in memory.
// It answers the calls that the svix SDK makes for the portal.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { randomBytes } from "node:crypto";

export interface FakeEndpoint {
  id: string;
  appId: string;
  url: string;
  description: string;
  eventTypes: string[] | null;
  metadata: Record<string, string>;
  secret: string;
  headers: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface FakeSvix {
  url: string;
  apps: Map<string, { id: string; uid: string; name: string }>;
  endpoints: Map<string, FakeEndpoint>;
  attempts: Map<string, any[]>;
  eventTypes: { name: string; description: string; schemas: Record<string, unknown> }[];
  close(): Promise<void>;
}

const now = () => new Date().toISOString();
const id = (prefix: string) => `${prefix}_${randomBytes(8).toString("hex")}`;

export async function startFakeSvix(eventTypes: FakeSvix["eventTypes"] = []): Promise<FakeSvix> {
  const fake = { apps: new Map(), endpoints: new Map(), attempts: new Map(), eventTypes } as Omit<FakeSvix, "url" | "close">;
  const appOf = (key: string) => fake.apps.get(key) ?? [...fake.apps.values()].find((a) => a.uid === key);
  const epOut = (e: FakeEndpoint) => ({
    id: e.id, url: e.url, description: e.description, eventTypes: e.eventTypes, metadata: e.metadata,
    uid: null, disabled: false, throttleRate: null, channels: null, version: 1, createdAt: e.createdAt, updatedAt: e.updatedAt,
  });

  const server: Server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const url = new URL(req.url ?? "/", "http://fake");
      const path = url.pathname.replace(/\/$/, "");
      const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : undefined;
      const send = (status: number, json?: unknown) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(json === undefined ? "" : JSON.stringify(json));
      };
      if (req.headers.authorization !== "Bearer test-token") return send(401, { code: "authentication_failed", detail: "bad token" });
      const notFound = () => send(404, { code: "not_found", detail: "Entity not found" });
      let m: RegExpMatchArray | null;

      if (req.method === "POST" && path === "/api/v1/app") {
        const found = [...fake.apps.values()].find((a) => a.uid === body.uid);
        if (found && url.searchParams.get("get_if_exists") === "true") return send(200, { ...found, metadata: {}, createdAt: now(), updatedAt: now() });
        if (found) return send(409, { code: "conflict", detail: "conflict" });
        const app = { id: id("app"), uid: body.uid, name: body.name };
        fake.apps.set(app.id, app);
        return send(201, { ...app, metadata: {}, createdAt: now(), updatedAt: now() });
      }
      if (req.method === "GET" && path === "/api/v1/event-type") {
        const withContent = url.searchParams.get("with_content") === "true";
        return send(200, { data: fake.eventTypes.map((e) => ({ ...e, schemas: withContent ? e.schemas : null, archived: false, deprecated: false, createdAt: now(), updatedAt: now() })), iterator: null, prevIterator: null, done: true });
      }
      if ((m = path.match(/^\/api\/v1\/app\/([^/]+)\/endpoint$/))) {
        const app = appOf(decodeURIComponent(m[1]));
        if (!app) return notFound();
        if (req.method === "GET") {
          const data = [...fake.endpoints.values()].filter((e) => e.appId === app.id).map(epOut);
          return send(200, { data, iterator: null, prevIterator: null, done: true });
        }
        if (req.method === "POST") {
          const e: FakeEndpoint = {
            id: id("ep"), appId: app.id, url: body.url, description: body.description ?? "", eventTypes: body.filterTypes ?? body.eventTypes ?? null,
            metadata: body.metadata ?? {}, secret: body.secret ?? `whsec_${randomBytes(24).toString("base64")}`, headers: {}, createdAt: now(), updatedAt: now(),
          };
          fake.endpoints.set(e.id, e);
          return send(201, epOut(e));
        }
      }
      if ((m = path.match(/^\/api\/v1\/app\/([^/]+)\/endpoint\/([^/]+)(\/secret|\/headers)?$/))) {
        const app = appOf(decodeURIComponent(m[1]));
        const e = fake.endpoints.get(decodeURIComponent(m[2]));
        if (!app || !e || e.appId !== app.id) return notFound();
        if (m[3] === "/secret" && req.method === "GET") return send(200, { key: e.secret });
        if (m[3] === "/headers" && req.method === "PUT") { e.headers = body.headers; return send(204); }
        if (m[3] === "/headers" && req.method === "GET") return send(200, { headers: {}, sensitive: Object.keys(e.headers) });
        if (!m[3] && req.method === "GET") return send(200, epOut(e));
        if (!m[3] && req.method === "DELETE") { fake.endpoints.delete(e.id); return send(204); }
      }
      if ((m = path.match(/^\/api\/v1\/app\/([^/]+)\/attempt\/endpoint\/([^/]+)$/)) && req.method === "GET") {
        const app = appOf(decodeURIComponent(m[1]));
        const e = fake.endpoints.get(decodeURIComponent(m[2]));
        if (!app || !e || e.appId !== app.id) return notFound();
        return send(200, { data: fake.attempts.get(e.id) ?? [], iterator: null, prevIterator: null, done: true });
      }
      notFound();
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address() as AddressInfo;
  return Object.assign(fake, {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((done) => server.close(() => done())),
  }) as FakeSvix;
}
