// Builds the core-api Fastify app.
import swagger from "@fastify/swagger";
import Fastify, { type FastifyServerOptions } from "fastify";
import { productRoutes } from "./products/routes.ts";
import { categoryRoutes } from "./categories/routes.ts";
import { customerRoutes } from "./customers/routes.ts";
import { orderRoutes } from "./orders/routes.ts";
import { product, problem } from "./products/schemas.ts";
import { category } from "./categories/schemas.ts";
import { customer } from "./customers/schemas.ts";
import { order } from "./orders/schemas.ts";
import { sendProblem } from "./problem.ts";
import { ConflictError, RuleError } from "./collection.ts";
import { newDb } from "./db.ts";
import { emitter } from "./events/emit.ts";
import { MemoryPublisher, type EventPublisher } from "./events/publisher.ts";
import { eventTypes } from "./events/schemas.ts";

// OpenAPI 3.1 webhooks: one entry per event type, so partners read each payload shape here (ADR-0006).
const webhooks = Object.fromEntries(Object.entries(eventTypes).map(([name, def]) => [name, {
  post: {
    operationId: `on${name.split(".").map((p) => p[0].toUpperCase() + p.slice(1)).join("")}`,
    summary: `${name} webhook`,
    description: def.description,
    requestBody: { required: true, content: { "application/json": { schema: def.schema } } },
    responses: { "2XX": { description: "The partner accepted the webhook" } },
  },
}]));

export interface AppDeps {
  // Where product events go. The default keeps them in memory.
  publisher?: EventPublisher;
}

export async function buildApp(opts: FastifyServerOptions = {}, deps: AppDeps = {}) {
  const app = Fastify({ ...opts, ajv: { customOptions: { removeAdditional: false, coerceTypes: "array" } } });
  app.addSchema(product);
  app.addSchema(category);
  app.addSchema(customer);
  app.addSchema(order);
  app.addSchema(problem);

  app.setErrorHandler((err: { validation?: unknown; statusCode?: number; message: string }, _req, reply) => {
    if (err.validation) return sendProblem(reply, 400, err.message);
    if (err instanceof ConflictError) return sendProblem(reply, 409, err.message);
    if (err instanceof RuleError) return sendProblem(reply, 400, err.message);
    const status = err.statusCode && err.statusCode < 500 ? err.statusCode : 500;
    return sendProblem(reply, status, status === 500 ? undefined : err.message);
  });
  app.setNotFoundHandler((req, reply) => sendProblem(reply, 404, `No route ${req.method} ${req.url}.`));

  await app.register(swagger, {
    openapi: {
      openapi: "3.1.0",
      info: { title: "Core API", version: "0.8.0", description: "The partner-facing API whose changes become webhooks." },
      tags: [
        { name: "products", description: "Products that partners sell" },
        { name: "categories", description: "Groups of products" },
        { name: "customers", description: "People who place orders" },
        { name: "orders", description: "Orders with priced lines and status steps" },
      ],
    },
    refResolver: { buildLocalReference: (json, _base, _fragment, i) => String(json.$id ?? `def-${i}`) },
  });
  app.get("/openapi.json", { schema: { hide: true } }, async () => ({ ...app.swagger(), webhooks }));
  app.get("/health", { schema: { hide: true } }, async () => ({ status: "ok" }));
  const publisher = deps.publisher ?? new MemoryPublisher();
  app.addHook("onClose", async () => publisher.close());
  const db = newDb();
  const emit = emitter(publisher);
  await app.register(productRoutes, { db, emit });
  await app.register(categoryRoutes, { db, emit });
  await app.register(customerRoutes, { db, emit });
  await app.register(orderRoutes, { db, emit });
  return app;
}
