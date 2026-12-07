// Builds the core-api Fastify app.
import swagger from "@fastify/swagger";
import Fastify, { type FastifyServerOptions } from "fastify";
import { productRoutes } from "./products/routes.ts";
import { ProductStore } from "./products/store.ts";
import { product, problem } from "./products/schemas.ts";
import { sendProblem } from "./problem.ts";
import { MemoryPublisher, type EventPublisher } from "./events/publisher.ts";

export interface AppDeps {
  // Where product events go. The default keeps them in memory.
  publisher?: EventPublisher;
}

export async function buildApp(opts: FastifyServerOptions = {}, deps: AppDeps = {}) {
  const app = Fastify({ ...opts, ajv: { customOptions: { removeAdditional: false, coerceTypes: "array" } } });
  app.addSchema(product);
  app.addSchema(problem);

  app.setErrorHandler((err: { validation?: unknown; statusCode?: number; message: string }, _req, reply) => {
    if (err.validation) return sendProblem(reply, 400, err.message);
    const status = err.statusCode && err.statusCode < 500 ? err.statusCode : 500;
    return sendProblem(reply, status, status === 500 ? undefined : err.message);
  });
  app.setNotFoundHandler((req, reply) => sendProblem(reply, 404, `No route ${req.method} ${req.url}.`));

  await app.register(swagger, {
    openapi: {
      openapi: "3.1.0",
      info: { title: "Core API", version: "0.4.0", description: "The partner-facing API whose changes become webhooks." },
      tags: [{ name: "products", description: "Products that partners sell" }],
    },
    refResolver: { buildLocalReference: (json, _base, _fragment, i) => String(json.$id ?? `def-${i}`) },
  });
  app.get("/openapi.json", { schema: { hide: true } }, async () => app.swagger());
  app.get("/health", { schema: { hide: true } }, async () => ({ status: "ok" }));
  const publisher = deps.publisher ?? new MemoryPublisher();
  app.addHook("onClose", async () => publisher.close());
  await app.register(productRoutes, { store: new ProductStore(), publisher });
  return app;
}
