// /v1/products CRUD routes.
import type {} from "@fastify/swagger";
import type { FastifyInstance } from "fastify";
import { ProductStore, ConflictError, type ProductInput } from "./store.ts";
import { productInput, productPatch, idParams } from "./schemas.ts";
import { sendProblem } from "../problem.ts";

const ref = (id: string) => ({ $ref: `${id}#` });
const errors = { 400: ref("Problem"), 404: ref("Problem"), 409: ref("Problem") };

export async function productRoutes(app: FastifyInstance, opts: { store: ProductStore }) {
  const { store } = opts;

  app.post<{ Body: ProductInput }>("/v1/products", {
    schema: { tags: ["products"], operationId: "createProduct", body: productInput, response: { 201: ref("Product"), 400: errors[400], 409: errors[409] } },
  }, async (req, reply) => {
    try {
      const created = store.create(req.body);
      return reply.code(201).header("location", `/v1/products/${created.id}`).send(created);
    } catch (err) {
      if (err instanceof ConflictError) return sendProblem(reply, 409, err.message);
      throw err;
    }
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
      const updated = store.update(req.params.id, req.body);
      return updated ?? sendProblem(reply, 404, `No product ${req.params.id}.`);
    } catch (err) {
      if (err instanceof ConflictError) return sendProblem(reply, 409, err.message);
      throw err;
    }
  });

  app.delete<{ Params: { id: string } }>("/v1/products/:id", {
    schema: { tags: ["products"], operationId: "deleteProduct", params: idParams, response: { 204: { type: "null" }, 404: errors[404] } },
  }, async (req, reply) => {
    return store.delete(req.params.id) ? reply.code(204).send() : sendProblem(reply, 404, `No product ${req.params.id}.`);
  });
}
