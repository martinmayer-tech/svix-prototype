// REQ-004 portal end to end (feature 0000005, AC-4 and AC-5). Needs `npm run stack:up` first.
// A partner signs in, adds a bearer endpoint, and sees Svix deliver a product event to their receiver.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { randomBytes } from "node:crypto";
import { createServer } from "node:net";
import { Svix } from "svix";
import { stackEnv, startService, until } from "../stack/stack.ts";

const partnerId = `e2e-${randomBytes(4).toString("hex")}`;
const password = randomBytes(12).toString("base64url");
const token = randomBytes(16).toString("hex");
const listening = /Server listening at http:\/\/[^\s"]+:(\d+)/;
const env = stackEnv();
const services: ReturnType<typeof startService>[] = [];
let portal = "";
let api = "";

// Finds a free port, so the endpoint URL is known before the receiver starts with the secret.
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

test.beforeAll(async () => {
  const p = startService("partner-portal", "src/server.ts", listening, {
    ...env, PORT: "0", PORTAL_PARTNERS: `${partnerId}:E2E Partner`,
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

test("REQ-004: a partner registers a bearer endpoint and receives a signed product event", async ({ page }, info) => {
  await page.goto(`${portal}/endpoints`);
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
  await accessible(page);

  await page.getByLabel("Partner").selectOption(partnerId);
  await page.getByLabel("Password").fill("wrong-password-123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert")).toContainText("did not match");

  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Endpoints" })).toBeVisible();
  await expect(page.getByText("No endpoints yet.")).toBeVisible();
  await accessible(page);

  await page.getByRole("link", { name: "Event types" }).click();
  await expect(page.getByRole("heading", { level: 2, name: "product.created" })).toBeVisible();
  await accessible(page);

  const port = await freePort();
  await page.getByRole("link", { name: "Endpoints" }).click();
  await page.getByRole("link", { name: "Add an endpoint" }).click();
  await accessible(page);
  await page.getByLabel("Endpoint URL").fill(`http://host.docker.internal:${port}/webhooks/svix`);
  await page.getByRole("button", { name: "Add the endpoint" }).click();
  await expect(page.getByRole("alert")).toContainText("Pick at least one event type");
  await expect(page.getByLabel("Endpoint URL")).toHaveValue(`http://host.docker.internal:${port}/webhooks/svix`);
  await accessible(page);

  await page.getByLabel("Description").fill("E2E receiver");
  await page.getByLabel("product.created").check();
  await page.getByLabel("product.updated").check();
  await page.getByLabel("Bearer token").check();
  await page.getByLabel("Credential").fill(token);
  await page.getByRole("button", { name: "Add the endpoint" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "Endpoint" })).toBeVisible();
  await expect(page.getByText(token)).toHaveCount(0);
  const secret = (await page.getByTestId("signing-secret").textContent())!.trim();
  expect(secret).toMatch(/^whsec_/);
  await accessible(page);

  const receiver = startService("partner-receiver", "src/server.ts", listening, {
    ...env, HOST: "0.0.0.0", PORT: String(port), PARTNER_ID: partnerId, WEBHOOK_SECRET: secret, AUTH_MODE: "bearer", AUTH_VALUE: token,
  });
  services.push(receiver);
  await receiver.match;

  const sku = `E2E-${randomBytes(3).toString("hex")}`;
  const created = await fetch(`${api}/v1/products`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ sku, name: "Portal lamp", priceMinor: 1200, currency: "GBP", status: "active" }),
  });
  expect(created.status).toBe(201);
  const product = await created.json();

  const got = await until(async () => {
    const items = (await (await fetch(`http://127.0.0.1:${port}/v1/webhooks`)).json()).items as any[];
    return items.find((w) => w.payload.data.product?.id === product.id);
  }, 30_000);
  expect(got.eventType).toBe("product.created");
  expect(got.payload.data.product.sku).toBe(sku);

  await expect(async () => {
    await page.reload();
    await expect(page.getByRole("cell", { name: "Succeeded" }).first()).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 20_000 });
  await expect(page.getByRole("cell", { name: "204" }).first()).toBeVisible();
  await info.attach("endpoint-page", { body: await page.screenshot({ fullPage: true }), contentType: "image/png" });

  await page.getByRole("button", { name: "Delete this endpoint" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Endpoints" })).toBeVisible();
  await expect(page.getByText("No endpoints yet.")).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
});
