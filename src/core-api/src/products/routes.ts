// /v1/products CRUD routes.
import type {} from "@fastify/swagger";
import type { FastifyBaseLogger, FastifyInstance } from "fastify";
import { metrics } from "@opentelemetry/api";
import { ProductStore, ConflictError, type ProductInput } from "./store.ts";
import { productInput, productPatch, idParams, listQuery, productPage } from "./schemas.ts";
import { encodeCursor, decodeCursor } from "../cursor.ts";
import { sendProblem } from "../problem.ts";
import { newEvent, type EventPublisher } from "../events/publisher.ts";
import type { EventType } from "../events/schemas.ts";

const ref = (id: string) => ({ $ref: `${id}#` });
const errors = { 400: ref("Problem"), 404: ref("Problem"), 409: ref("Problem") };

export async function productRoutes(app: FastifyInstance, opts: { store: ProductStore; publisher: EventPublisher }) {
  const { store, publisher } = opts;
  const meter = metrics.getMeter("core-api");
  const createdCounter = meter.createCounter("products.created", { description: "Products created" });
  const publishFailed = meter.createCounter("events.publish_failed", { description: "Product events that failed to publish" });

  // Publishes after the store write. A failure goes to the log and a counter, and the call still succeeds (ADR-0005).
  async function publish(log: FastifyBaseLogger, key: string, type: EventType, data: object) {
    const event = newEvent(type, data);
    try {
      await publisher.publish(key, event);
    } catch (err) {
      publishFailed.add(1, { "event.type": type });
      log.error({ err, eventId: event.id, eventType: type }, "event publish failed");
    }
  }

  app.post<{ Body: ProductInput }>("/v1/products", {
    schema: { tags: ["products"], operationId: "createProduct", body: productInput, response: { 201: ref("Product"), 400: errors[400], 409: errors[409] } },
  }, async (req, reply) => {
    try {
      const created = store.create(req.body);
      createdCounter.add(1);
      await publish(req.log, created.id, "product.created", { product: created });
      return reply.code(201).header("location", `/v1/products/${created.id}`).send(created);
    } catch (err) {
      if (err instanceof ConflictError) return sendProblem(reply, 409, err.message);
      throw err;
    }
  });

  app.get<{ Querystring: { limit: number; cursor?: string } }>("/v1/products", {
    schema: { tags: ["products"], operationId: "listProducts", querystring: listQuery, response: { 200: productPage, 400: errors[400] } },
  }, async (req, reply) => {
    const after = req.query.cursor === undefined ? 0 : decodeCursor(req.query.cursor);
    if (after === null) return sendProblem(reply, 400, "The cursor is not valid.");
    const page = store.page(req.query.limit, after);
    return { items: page.items, nextCursor: page.last === null ? null : encodeCursor(page.last) };
  });

  app.get<{ Params: { id: string } }>("/v1/products/:id", {
    schema: { tags: ["products"], operationId: "getProduct", params: idParams, response: { 200: ref("Product"), 404: errors[404] } },
  }, async (req, reply) => {
    const found = store.get(req.params.id);
    return found ?? sendProblem(reply, 404, `No product ${req.params.id}.`);
  });

  app.patch<{ Params: { id: string }; Body: Partial<ProductInput> }>("/v1/products/:id", {
    schema: { tags: ["products"], operationId: "updateProduct", params: idParams, body: productPatch, response: { 200: ref("Product"), ...errors } },
  }, async (req, reply) => {
    try {
      const before = store.get(req.params.id);
      const updated = store.update(req.params.id, req.body);
      if (!before || !updated) return sendProblem(reply, 404, `No product ${req.params.id}.`);
      const changed = Object.keys(req.body).filter((k) => before[k as keyof ProductInput] !== updated[k as keyof ProductInput]);
      if (changed.length > 0) await publish(req.log, updated.id, "product.updated", { product: updated, changed });
      return updated;
    } catch (err) {
      if (err instanceof ConflictError) return sendProblem(reply, 409, err.message);
      throw err;
    }
  });

  app.delete<{ Params: { id: string } }>("/v1/products/:id", {
    schema: { tags: ["products"], operationId: "deleteProduct", params: idParams, response: { 204: { type: "null" }, 404: errors[404] } },
  }, async (req, reply) => {
    const found = store.get(req.params.id);
    if (!found || !store.delete(found.id)) return sendProblem(reply, 404, `No product ${req.params.id}.`);
    await publish(req.log, found.id, "product.deleted", { id: found.id, sku: found.sku });
    return reply.code(204).send();
  });
}
