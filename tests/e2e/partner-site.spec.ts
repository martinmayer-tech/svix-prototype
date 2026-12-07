// REQ-004 partner sites end to end (feature 0000006, AC-4 and AC-5). Needs `npm run stack:up` first.
// Two partners with different filters follow one product through create, update, and delete.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { randomBytes } from "node:crypto";
import { Svix } from "svix";
import { stackEnv, startService } from "../stack/stack.ts";

const env = stackEnv();
const svix = new Svix(env.SVIX_API_TOKEN, { serverUrl: env.SVIX_SERVER_URL });
const listening = /Server listening at http:\/\/[^\s"]+:(\d+)/;
const services: ReturnType<typeof startService>[] = [];
const apps: string[] = [];
const run = randomBytes(3).toString("hex");
let api = "";
const site: Record<"a" | "b" | "down", string> = { a: "", b: "", down: "" };

const secret = () => `whsec_${randomBytes(24).toString("base64")}`;

// Starts a receiver and a BFF for one partner, and registers its Svix endpoint.
async function partner(key: "a" | "b", name: string, eventTypes: string[] | undefined, auth: { mode: string; value: string; header: Record<string, string> }) {
  const id = `site-${key}-${run}`;
  const s = secret();
  const receiver = startService("partner-receiver", "src/server.ts", listening, {
    ...env, HOST: "0.0.0.0", PORT: "0", PARTNER_ID: id, WEBHOOK_SECRET: s, AUTH_MODE: auth.mode, AUTH_VALUE: auth.value,
  });
  services.push(receiver);
  const port = (await receiver.match)[1];
  const bff = startService("partner-bff", "src/server.ts", listening, {
    ...env, PORT: "0", PARTNER_ID: id, PARTNER_NAME: name, RECEIVER_URL: `http://127.0.0.1:${port}`, CORE_API_URL: api,
  });
  services.push(bff);
  const app = await svix.application.create({ name, uid: id });
  apps.push(app.id);
  const ep = await svix.endpoint.create(app.id, { url: `http://host.docker.internal:${port}/webhooks/svix`, secret: s, eventTypes });
  await svix.endpoint.setHeaders(app.id, ep.id, { headers: auth.header });
  site[key] = `http://127.0.0.1:${(await bff.match)[1]}`;
}

async function accessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

const productRow = (page: Page, sku: string) => page.locator("#products tbody tr").filter({ hasText: sku });

test.beforeAll(async () => {
  const a = startService("core-api", "src/server.ts", listening, { ...env, PORT: "0" });
  const r = startService("event-relay", "src/main.ts", /event-relay consuming/, env);
  services.push(a, r);
  api = `http://127.0.0.1:${(await a.match)[1]}`;
  await r.match;
  const token = randomBytes(16).toString("hex");
  const key = randomBytes(16).toString("hex");
  // Partner A sets no filter, so it gets every event type. Partner B takes product.created only.
  await partner("a", "Partner A", undefined, { mode: "bearer", value: token, header: { Authorization: `Bearer ${token}` } });
  await partner("b", "Partner B", ["product.created"], { mode: "api-key", value: key, header: { "X-Api-Key": key } });
  const down = startService("partner-bff", "src/server.ts", listening, { ...env, PORT: "0", PARTNER_ID: "down", RECEIVER_URL: "http://127.0.0.1:9" });
  services.push(down);
  site.down = `http://127.0.0.1:${(await down.match)[1]}`;
});

test.afterAll(async () => {
  for (const s of services) s.child.kill();
  for (const id of apps) await svix.application.delete(id).catch(() => undefined);
});

test("REQ-004, REQ-006 (0000007): two partner sites follow a product and an order through their own filters", async ({ browser }, info) => {
  const pageA = await (await browser.newContext()).newPage();
  const pageB = await (await browser.newContext()).newPage();
  const xss: string[] = [];
  for (const page of [pageA, pageB]) page.on("dialog", (d) => { xss.push(d.message()); return d.dismiss(); });
  await pageA.goto(site.a);
  await pageB.goto(site.b);
  await expect(pageA.locator("#partner-name")).toHaveText("Partner A");
  await expect(pageB.locator("#partner-name")).toHaveText("Partner B");
  await expect(pageA.getByText("No products yet.")).toBeVisible();
  await accessible(pageA);

  const sku = `SITE-${run}`;
  const name = `<img src=x onerror="alert('xss')">Lamp ${run}`;
  const created = await fetch(`${api}/v1/products`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ sku, name, priceMinor: 1250, currency: "GBP", status: "active" }),
  });
  expect(created.status).toBe(201);
  const product = await created.json();

  for (const page of [pageA, pageB]) {
    const row = productRow(page, sku);
    await expect(row).toContainText(name, { timeout: 30_000 });
    await expect(row).toContainText("£12.50");
    await expect(row).toContainText("In sync");
  }
  await expect(pageA.locator("#announce")).toContainText("new webhook");
  await accessible(pageA);

  const patched = await fetch(`${api}/v1/products/${product.id}`, {
    method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ priceMinor: 1500 }),
  });
  expect(patched.status).toBe(200);
  await expect(productRow(pageA, sku)).toContainText("£15.00", { timeout: 30_000 });
  await expect(productRow(pageA, sku)).toContainText("In sync");
  await expect(productRow(pageA, sku)).toContainText("product.updated");
  await expect(pageA.locator("#feed tbody tr").filter({ hasText: "priceMinor" })).toHaveCount(1);
  await expect(productRow(pageB, sku)).toContainText("Different");
  await expect(productRow(pageB, sku)).toContainText("£12.50");
  await info.attach("partner-a-after-update", { body: await pageA.screenshot({ fullPage: true }), contentType: "image/png" });
  await info.attach("partner-b-after-update", { body: await pageB.screenshot({ fullPage: true }), contentType: "image/png" });

  expect((await fetch(`${api}/v1/products/${product.id}`, { method: "DELETE" })).status).toBe(204);
  await expect(productRow(pageA, sku)).toHaveCount(0, { timeout: 30_000 });
  await expect(pageA.locator("#feed tbody tr").filter({ hasText: "product.deleted" }).first()).toBeVisible();
  await expect(productRow(pageB, sku)).toContainText("Missing", { timeout: 10_000 });
  await expect(pageB.locator("#feed tbody tr").filter({ hasText: "product.updated" })).toHaveCount(0);

  // An order reaches partner A, which has no filter, and never partner B.
  const post = async (path: string, body: object) => (await fetch(api + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })).json();
  const buyer = await post("/v1/customers", { email: `buyer-${run}@example.com`, name: "Site buyer", country: "GB" });
  const bulb = await post("/v1/products", { sku: `BULB-${run}`, name: "Bulb", priceMinor: 450, currency: "GBP", status: "active" });
  const order = await post("/v1/orders", { customerId: buyer.id, lines: [{ productId: bulb.id, quantity: 3 }] });
  await post(`/v1/orders/${order.id}/status`, { status: "paid" });
  await expect(pageA.locator("#feed tbody tr").filter({ hasText: "order.status_changed" }).filter({ hasText: "pending to paid, GBP 13.50" })).toHaveCount(1, { timeout: 30_000 });
  await expect(pageA.locator("#feed tbody tr").filter({ hasText: "order.created" }).filter({ hasText: "1 line, GBP 13.50" })).toHaveCount(1);
  await expect(pageA.locator("#summary")).toContainText("Other events");
  await expect(productRow(pageB, `BULB-${run}`)).toBeVisible({ timeout: 10_000 });
  await expect(pageB.locator("#feed tbody tr").filter({ hasText: "order." })).toHaveCount(0);
  await accessible(pageA);

  expect(xss, "markup in a product name never runs").toEqual([]);
  await expect(pageA.locator("#products img, #feed img")).toHaveCount(0);
});

test("REQ-004: a site whose receiver is down shows an alert", async ({ page }) => {
  await page.goto(site.down);
  await expect(page.getByRole("alert")).toContainText("receiver did not answer");
  await accessible(page);
});
