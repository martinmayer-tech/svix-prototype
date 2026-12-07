// Starts one partner receiver. HOST defaults to localhost only.
// Settings: PARTNER_ID, WEBHOOK_SECRET, AUTH_MODE (none, bearer, api-key, basic), AUTH_VALUE, PORT.
import { buildApp, type AuthMode } from "./app.ts";

const secret = process.env.WEBHOOK_SECRET;
if (!secret) {
  console.error("partner-receiver: WEBHOOK_SECRET is not set");
  process.exit(1);
}
const app = await buildApp({
  partnerId: process.env.PARTNER_ID ?? "partner",
  webhookSecret: secret,
  authMode: (process.env.AUTH_MODE ?? "none") as AuthMode,
  authValue: process.env.AUTH_VALUE ?? "",
}, { logger: true });
await app.listen({ host: process.env.HOST ?? "127.0.0.1", port: Number(process.env.PORT ?? 3200) });
