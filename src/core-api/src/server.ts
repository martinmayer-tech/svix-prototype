// Starts core-api. HOST and PORT set the address; the default binds to localhost only.
import { buildApp } from "./app.ts";

const app = await buildApp({ logger: true });
await app.listen({ host: process.env.HOST ?? "127.0.0.1", port: Number(process.env.PORT ?? 3000) });
