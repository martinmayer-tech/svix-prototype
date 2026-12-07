// Starts one partner's BFF. HOST defaults to localhost only, and PORT to 3400.
// Settings: PARTNER_ID, PARTNER_NAME, RECEIVER_URL, CORE_API_URL (optional), HOST, PORT.
import { buildApp } from "./app.ts";

const receiverUrl = process.env.RECEIVER_URL;
if (!receiverUrl) {
  console.error("partner-bff: RECEIVER_URL is not set");
  process.exit(1);
}
const partnerId = process.env.PARTNER_ID ?? "partner";
const app = await buildApp({
  partnerId,
  partnerName: process.env.PARTNER_NAME ?? partnerId,
  receiverUrl,
  coreApiUrl: process.env.CORE_API_URL || undefined,
}, { logger: true });
await app.listen({ host: process.env.HOST ?? "127.0.0.1", port: Number(process.env.PORT ?? 3400) });
