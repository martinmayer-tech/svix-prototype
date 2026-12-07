// Starts the partner portal. HOST defaults to localhost only, and PORT to 3300.
import { buildApp } from "./app.ts";
import { configFromEnv } from "./config.ts";

let config;
try {
  config = configFromEnv(process.env);
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}
const app = await buildApp(config, { logger: true });
await app.listen({ host: process.env.HOST ?? "127.0.0.1", port: Number(process.env.PORT ?? 3300) });
