// /v1/products CRUD routes. The app error handler turns a ConflictError into 409.
import type {} from "@fastify/swagger";
import type { FastifyInstance } from "fastify";
import { metrics } from "@opentelemetry/api";
import type { Db } from "../db.ts";
import type { Emit } from "../events/emit.ts";
import { sendProblem } from "../problem.ts";
import { contains, sendPage } from "../lists.ts";
import { createProduct, updateProduct, type ProductInput } from "./store.ts";
import { productInput, productPatch, idParams, productQuery, productPage } from "./schemas.ts";

const ref = (id: string) => ({ $ref: `${id}#` });
const errors = { 400: ref("Problem"), 404: ref("Problem"), 409: ref("Problem") };
const tags = ["products"];

interface ProductListQuery { limit: number; cursor?: string; status?: string; categoryId?: string; q?: string }

export async function productRoutes(app: FastifyInstance, opts: { db: Db; emit: Emit }) {
  const { db, emit } = opts;
  const createdCounter = metrics.getMeter("core-api").createCounter("products.created", { description: "Products created" });

  app.post<{ Body: ProductInput }>("/v1/products", {
    schema: { tags, operationId: "createProduct", body: productInput, response: { 201: ref("Product"), 400: errors[400], 409: errors[409] } },
  }, async (req, reply) => {
    const created = createProduct(db, req.body);
    createdCounter.add(1);
    await emit(req.log, created.id, "product.created", { product: created });
    return reply.code(201).header("location", `/v1/products/${created.id}`).send(created);
  });

  app.get<{ Querystring: ProductListQuery }>("/v1/products", {
    schema: { tags, operationId: "listProducts", querystring: productQuery, response: { 200: productPage, 400: errors[400] } },
  }, async (req, reply) => {
    const { status, categoryId, q } = req.query;
    return sendPage(reply, db.products, req.query, (p) =>
      (status === undefined || p.status === status) && (categoryId === undefined || p.categoryId === categoryId) && contains(p.name, q));
  });

  app.get<{ Params: { id: string } }>("/v1/products/:id", {
    schema: { tags, operationId: "getProduct", params: idParams, response: { 200: ref("Product"), 404: errors[404] } },
  }, async (req, reply) => db.products.get(req.params.id) ?? sendProblem(reply, 404, `No product ${req.params.id}.`));

  app.patch<{ Params: { id: string }; Body: Record<string, unknown> }>("/v1/products/:id", {
    schema: { tags, operationId: "updateProduct", params: idParams, body: productPatch, response: { 200: ref("Product"), ...errors } },
  }, async (req, reply) => {
    const result = updateProduct(db, req.params.id, req.body);
    if (!result) return sendProblem(reply, 404, `No product ${req.params.id}.`);
    if (result.changed.length > 0) await emit(req.log, result.product.id, "product.updated", { product: result.product, changed: result.changed });
    return result.product;
  });

  // Orders copy each line's price, so deleting a product leaves past orders intact.
  app.delete<{ Params: { id: string } }>("/v1/products/:id", {
    schema: { tags, operationId: "deleteProduct", params: idParams, response: { 204: { type: "null" }, 404: errors[404] } },
  }, async (req, reply) => {
    const found = db.products.get(req.params.id);
    if (!found || !db.products.delete(found.id)) return sendProblem(reply, 404, `No product ${req.params.id}.`);
    await emit(req.log, found.id, "product.deleted", { id: found.id, sku: found.sku });
    return reply.code(204).send();
  });
}
