// Starts core-api on a random local port for one test file.
import type { TestContext } from "node:test";
import { buildApp, type AppDeps } from "../../src/app.ts";

export async function start(t: TestContext, deps: AppDeps = {}): Promise<string> {
  const app = await buildApp({ logger: false }, deps);
  const url = await app.listen({ host: "127.0.0.1", port: 0 });
  t.after(() => app.close());
  return url;
}

export async function call(base: string, method: string, path: string, body?: unknown) {
  const res = await fetch(base + path, {
    method,
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, headers: res.headers, body: text ? JSON.parse(text) : undefined };
}

export const product = (sku = "SKU-1") => ({
  sku, name: "Desk lamp", description: "A brass lamp", priceMinor: 4999, currency: "GBP", status: "active",
});
