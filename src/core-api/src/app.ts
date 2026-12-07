// Builds the core-api Fastify app.
import type {} from "@fastify/swagger";
import Fastify, { type FastifyServerOptions } from "fastify";
import { productRoutes } from "./products/routes.ts";
import { ProductStore } from "./products/store.ts";
import { product, problem } from "./products/schemas.ts";
import { sendProblem } from "./problem.ts";

export async function buildApp(opts: FastifyServerOptions = {}) {
  const app = Fastify({ ...opts, ajv: { customOptions: { removeAdditional: false, coerceTypes: "array" } } });
  app.addSchema(product);
  app.addSchema(problem);

  app.setErrorHandler((err: { validation?: unknown; statusCode?: number; message: string }, _req, reply) => {
    if (err.validation) return sendProblem(reply, 400, err.message);
    const status = err.statusCode && err.statusCode < 500 ? err.statusCode : 500;
    return sendProblem(reply, status, status === 500 ? undefined : err.message);
  });
  app.setNotFoundHandler((req, reply) => sendProblem(reply, 404, `No route ${req.method} ${req.url}.`));

  app.get("/health", { schema: { hide: true } }, async () => ({ status: "ok" }));
  await app.register(productRoutes, { store: new ProductStore() });
  return app;
}
