// Starts the BFF against a fake receiver and a fake core API.
import type { TestContext } from "node:test";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { buildApp } from "../../src/app.ts";

export interface Fakes {
  // Stored webhooks in the receiver's list shape. The fake returns them newest first.
  webhooks: any[];
  // Products by id that the fake core API returns. A missing id gets 404.
  products: Map<string, any>;
  receiverDown: boolean;
  receiverDelayMs: number;
  coreCalls: number;
}

async function listen(server: Server) {
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

export async function start(t: TestContext, opts: { coreApi?: boolean } = {}) {
  const fakes: Fakes = { webhooks: [], products: new Map(), receiverDown: false, receiverDelayMs: 0, coreCalls: 0 };
  const receiver = createServer((req, res) => {
    if (fakes.receiverDown) { res.writeHead(503).end(); return; }
    setTimeout(() => {
      if (req.url !== "/v1/webhooks") { res.writeHead(404).end(); return; }
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ items: [...fakes.webhooks].reverse() }));
    }, fakes.receiverDelayMs);
  });
  const core = createServer((req, res) => {
    fakes.coreCalls++;
    const m = req.url?.match(/^\/v1\/products\/([^/]+)$/);
    const p = m ? fakes.products.get(decodeURIComponent(m[1])) : undefined;
    if (!p) {
      res.writeHead(404, { "content-type": "application/problem+json" });
      res.end(JSON.stringify({ type: "about:blank", title: "Not Found", status: 404 }));
      return;
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(p));
  });
  const receiverUrl = await listen(receiver);
  const coreUrl = await listen(core);
  const app = await buildApp({
    partnerId: "partner-a", partnerName: "Partner <A>", receiverUrl, coreApiUrl: opts.coreApi === false ? undefined : coreUrl, timeoutMs: 300,
  });
  const base = await app.listen({ host: "127.0.0.1", port: 0 });
  t.after(async () => {
    await app.close();
    receiver.closeAllConnections(); core.closeAllConnections();
    await new Promise((d) => receiver.close(d));
    await new Promise((d) => core.close(d));
  });
  return { base, fakes, app };
}

let n = 0;
const pad = (x: number) => String(x).padStart(12, "0");

export function product(id: string, over: Record<string, unknown> = {}) {
  return {
    id, sku: `SKU-${id.slice(-3)}`, name: "Desk lamp", description: "", priceMinor: 1000, currency: "GBP", status: "active",
    createdAt: "2026-12-07T10:00:00.000Z", updatedAt: "2026-12-07T10:00:00.000Z", ...over,
  };
}

// One stored webhook as the receiver lists it.
export function webhook(type: "product.created" | "product.updated" | "product.deleted", occurredAt: string, data: any, receivedAt = occurredAt) {
  n++;
  return {
    svixId: `msg_${pad(n)}`, eventType: type, receivedAt,
    payload: { id: `evt_${pad(n)}`, type, occurredAt, data },
  };
}
