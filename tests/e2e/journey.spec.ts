// REQ-001 to REQ-004 the whole partner journey (feature 0000008). Needs `npm run stack:up` first.
// A partner registers a Basic endpoint in the portal, the API changes records, and the partner site shows each webhook.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { randomBytes } from "node:crypto";
import { createServer } from "node:net";
import { Svix } from "svix";
import { stackEnv, startService } from "../stack/stack.ts";
import { servicesWithSpans } from "./traces.ts";

const run = randomBytes(3).toString("hex");
const partnerId = `journey-${run}`;
const password = randomBytes(12).toString("base64url");
const basic = `journey:${randomBytes(12).toString("hex")}`;
const listening = /Server listening at http:\/\/[^\s"]+:(\d+)/;
const env = stackEnv();
const services: ReturnType<typeof startService>[] = [];
const started = Date.now();
let portal = "";
let api = "";

const freePort = () => new Promise<number>((resolve) => {
  const s = createServer().listen(0, "0.0.0.0", () => {
    const { port } = s.address() as { port: number };
    s.close(() => resolve(port));
  });
});

async function accessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

async function call(method: string, path: string, body?: object) {
  const res = await fetch(api + path, {
    method, headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined,
  });
  expect(res.status, `${method} ${path}`).toBeLessThan(300);
  return res.status === 204 ? undefined : res.json();
}

test.beforeAll(async () => {
  const p = startService("partner-portal", "src/server.ts", listening, {
    ...env, PORT: "0", PORTAL_PARTNERS: `${partnerId}:Journey Partner`,
    [`PORTAL_PASSWORD_${partnerId.toUpperCase().replace(/-/g, "_")}`]: password,
  });
  const a = startService("core-api", "src/server.ts", listening, { ...env, PORT: "0" });
  const r = startService("event-relay", "src/main.ts", /event-relay consuming/, env);
  services.push(p, a, r);
  portal = `http://127.0.0.1:${(await p.match)[1]}`;
  api = `http://127.0.0.1:${(await a.match)[1]}`;
  await r.match;
});

test.afterAll(async () => {
  for (const s of services) s.child.kill();
  const svix = new Svix(env.SVIX_API_TOKEN, { serverUrl: env.SVIX_SERVER_URL });
  await svix.application.delete(partnerId).catch(() => undefined);
});

test("REQ-001 to REQ-004: a partner registers in the portal and follows an order on their own site", async ({ browser }, info) => {
  test.setTimeout(120_000);
  const portalPage = await (await browser.newContext()).newPage();
  const sitePage = await (await browser.newContext()).newPage();

  // REQ-001: register a Basic endpoint for product, customer, and order events. Leave out category events.
  await portalPage.goto(`${portal}/login`);
  await portalPage.getByLabel("Partner").selectOption(partnerId);
  await portalPage.getByLabel("Password").fill(password);
  await portalPage.getByRole("button", { name: "Sign in" }).click();
  await expect(portalPage.getByRole("heading", { level: 1, name: "Endpoints" })).toBeVisible();
  await portalPage.getByRole("link", { name: "Add an endpoint" }).click();
  const port = await freePort();
  await portalPage.getByLabel("Endpoint URL").fill(`http://host.docker.internal:${port}/webhooks/svix`);
  await portalPage.getByLabel("Description").fill("Journey receiver");
  for (const type of ["product.created", "customer.created", "order.created", "order.status_changed"]) {
    await portalPage.getByLabel(type, { exact: true }).check();
  }
  await portalPage.getByLabel("Basic", { exact: true }).check();
  await portalPage.getByLabel("Credential").fill(basic);
  await portalPage.getByRole("button", { name: "Add the endpoint" }).click();
  await expect(portalPage.getByRole("heading", { level: 1, name: "Endpoint" })).toBeVisible();
  await expect(portalPage.getByText(basic)).toHaveCount(0);
  const secret = (await portalPage.getByTestId("signing-secret").textContent())!.trim();
  const endpointUrl = portalPage.url();
  await accessible(portalPage);

  const receiver = startService("partner-receiver", "src/server.ts", listening, {
    ...env, HOST: "0.0.0.0", PORT: String(port), PARTNER_ID: partnerId, WEBHOOK_SECRET: secret, AUTH_MODE: "basic", AUTH_VALUE: basic,
  });
  services.push(receiver);
  await receiver.match;
  const bff = startService("partner-bff", "src/server.ts", listening, {
    ...env, PORT: "0", PARTNER_ID: partnerId, PARTNER_NAME: "Journey Partner", RECEIVER_URL: `http://127.0.0.1:${port}`, CORE_API_URL: api,
  });
  services.push(bff);
  await sitePage.goto(`http://127.0.0.1:${(await bff.match)[1]}`);
  await expect(sitePage.locator("#partner-name")).toHaveText("Journey Partner");
  await expect(sitePage.getByText("No products yet.")).toBeVisible();

  // REQ-002: change records in core-api, then watch the site.
  const category = await call("POST", "/v1/categories", { name: "Lighting", slug: `lighting-${run}` });
  const product = await call("POST", "/v1/products", {
    sku: `JRN-${run}`, name: "Journey lamp", priceMinor: 2000, currency: "GBP", status: "active", categoryId: category.id,
  });
  const customer = await call("POST", "/v1/customers", { email: `journey-${run}@example.com`, name: "Journey buyer", country: "GB" });
  const order = await call("POST", "/v1/orders", { customerId: customer.id, lines: [{ productId: product.id, quantity: 2 }] });
  await call("POST", `/v1/orders/${order.id}/status`, { status: "paid" });
  await call("POST", `/v1/orders/${order.id}/status`, { status: "shipped" });
  await call("PATCH", `/v1/categories/${category.id}`, { name: "Lamps" });

  const feed = sitePage.locator("#feed tbody tr");
  await expect(feed.filter({ hasText: "paid to shipped" })).toHaveCount(1, { timeout: 30_000 });
  await expect(feed.filter({ hasText: "pending to paid" })).toHaveCount(1);
  await expect(feed.filter({ hasText: "order.created" })).toHaveCount(1);
  await expect(feed.filter({ hasText: "customer.created" })).toHaveCount(1);
  await expect(feed.filter({ hasText: "product.created" })).toHaveCount(1);
  await expect(feed.filter({ hasText: "category." })).toHaveCount(0);
  await expect(feed).toHaveCount(5);
  const row = sitePage.locator("#products tbody tr").filter({ hasText: `JRN-${run}` });
  await expect(row).toContainText("£20.00");
  await expect(row).toContainText("In sync");
  await accessible(sitePage);
  await info.attach("journey-site", { body: await sitePage.screenshot({ fullPage: true }), contentType: "image/png" });

  // REQ-003: the portal shows the deliveries.
  await expect(async () => {
    await portalPage.goto(endpointUrl);
    await expect(portalPage.getByRole("cell", { name: "Succeeded" })).toHaveCount(5, { timeout: 1000 });
  }).toPass({ timeout: 20_000 });
  await info.attach("journey-portal", { body: await portalPage.screenshot({ fullPage: true }), contentType: "image/png" });

  // REQ-004: OpenObserve holds spans from each service in the journey.
  const want = ["core-api", "event-relay", "partner-receiver", "partner-bff", "partner-portal", "svix-server"];
  await expect(async () => {
    const seen = await servicesWithSpans(env, started);
    expect(want.filter((s) => !seen.includes(s))).toEqual([]);
  }).toPass({ timeout: 60_000, intervals: [2000] });
});
