// A fake Svix server for relay tests. It keeps event types, applications, and messages in memory.
// It answers the event-type, application-list, and message-create calls that the svix SDK makes.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export interface FakeSvix {
  url: string;
  eventTypes: Map<string, any>;
  apps: { id: string; uid: string; name: string }[];
  messages: Map<string, any[]>;
  calls: string[];
  failMessages: boolean;
  close(): Promise<void>;
}

export async function startFakeSvix(opts: { apps?: string[]; pageSize?: number } = {}): Promise<FakeSvix> {
  const pageSize = opts.pageSize ?? 50;
  const fake: Omit<FakeSvix, "url" | "close"> = {
    eventTypes: new Map(),
    apps: (opts.apps ?? []).map((uid, i) => ({ id: `app_${i}`, uid, name: uid })),
    messages: new Map(),
    calls: [],
    failMessages: false,
  };
  const server: Server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const url = new URL(req.url ?? "/", "http://fake");
      const path = url.pathname.replace(/\/$/, "");
      const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : undefined;
      fake.calls.push(`${req.method} ${path}`);
      const send = (status: number, json: unknown) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(json));
      };
      if (req.headers.authorization !== "Bearer test-token") return send(401, { code: "authentication_failed" });
      let m: RegExpMatchArray | null;
      if (req.method === "POST" && path === "/api/v1/event-type") {
        if (fake.eventTypes.has(body.name)) return send(409, { code: "conflict" });
        fake.eventTypes.set(body.name, body);
        return send(201, { ...body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      }
      if (req.method === "PUT" && (m = path.match(/^\/api\/v1\/event-type\/([^/]+)$/))) {
        const name = decodeURIComponent(m[1]);
        fake.eventTypes.set(name, { name, ...body });
        return send(200, { name, ...body, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      }
      if (req.method === "GET" && path === "/api/v1/app") {
        const start = Number(url.searchParams.get("iterator") ?? 0);
        const data = fake.apps.slice(start, start + pageSize).map((a) => ({ ...a, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), metadata: {} }));
        const next = start + pageSize;
        return send(200, { data, iterator: String(next), prevIterator: null, done: next >= fake.apps.length });
      }
      if (req.method === "POST" && (m = path.match(/^\/api\/v1\/app\/([^/]+)\/msg$/))) {
        if (fake.failMessages) return send(503, { code: "unavailable" });
        const app = decodeURIComponent(m[1]);
        const list = fake.messages.get(app) ?? [];
        if (body.eventId && list.some((x) => x.eventId === body.eventId)) return send(409, { code: "conflict" });
        list.push(body);
        fake.messages.set(app, list);
        return send(202, { ...body, id: `msg_${list.length}`, timestamp: new Date().toISOString() });
      }
      send(404, { code: "not_found" });
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address() as AddressInfo;
  return Object.assign(fake, {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((done) => server.close(() => done())),
  });
}
