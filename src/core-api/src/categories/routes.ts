// /v1/categories CRUD routes (0000007 REQ-001). The app error handler turns a ConflictError into 409.
import type {} from "@fastify/swagger";
import type { FastifyInstance } from "fastify";
import type { Db } from "../db.ts";
import type { Emit } from "../events/emit.ts";
import { sendProblem } from "../problem.ts";
import { contains, sendPage } from "../lists.ts";
import { idParams } from "../products/schemas.ts";
import { categoryInput, categoryPatch, categoryQuery, categoryPage } from "./schemas.ts";
import { createCategory, updateCategory, deleteCategory, type CategoryInput } from "./store.ts";

const ref = (id: string) => ({ $ref: `${id}#` });
const tags = ["categories"];

export async function categoryRoutes(app: FastifyInstance, opts: { db: Db; emit: Emit }) {
  const { db, emit } = opts;
  app.post<{ Body: CategoryInput }>("/v1/categories", {
    schema: { tags, operationId: "createCategory", body: categoryInput, response: { 201: ref("Category"), 400: ref("Problem"), 409: ref("Problem") } },
  }, async (req, reply) => {
    const created = createCategory(db, req.body);
    await emit(req.log, created.id, "category.created", { category: created });
    return reply.code(201).header("location", `/v1/categories/${created.id}`).send(created);
  });

  app.get<{ Querystring: { limit: number; cursor?: string; q?: string } }>("/v1/categories", {
    schema: { tags, operationId: "listCategories", querystring: categoryQuery, response: { 200: categoryPage, 400: ref("Problem") } },
  }, async (req, reply) => sendPage(reply, db.categories, req.query, (c) => contains(c.name, req.query.q)));

  app.get<{ Params: { id: string } }>("/v1/categories/:id", {
    schema: { tags, operationId: "getCategory", params: idParams, response: { 200: ref("Category"), 404: ref("Problem") } },
  }, async (req, reply) => db.categories.get(req.params.id) ?? sendProblem(reply, 404, `No category ${req.params.id}.`));

  app.patch<{ Params: { id: string }; Body: Partial<CategoryInput> }>("/v1/categories/:id", {
    schema: { tags, operationId: "updateCategory", params: idParams, body: categoryPatch, response: { 200: ref("Category"), 400: ref("Problem"), 404: ref("Problem"), 409: ref("Problem") } },
  }, async (req, reply) => {
    const result = updateCategory(db, req.params.id, req.body);
    if (!result) return sendProblem(reply, 404, `No category ${req.params.id}.`);
    if (result.changed.length > 0) await emit(req.log, result.category.id, "category.updated", { category: result.category, changed: result.changed });
    return result.category;
  });

  app.delete<{ Params: { id: string } }>("/v1/categories/:id", {
    schema: { tags, operationId: "deleteCategory", params: idParams, response: { 204: { type: "null" }, 404: ref("Problem"), 409: ref("Problem") } },
  }, async (req, reply) => {
    const gone = deleteCategory(db, req.params.id);
    if (!gone) return sendProblem(reply, 404, `No category ${req.params.id}.`);
    await emit(req.log, gone.id, "category.deleted", { id: gone.id, slug: gone.slug });
    return reply.code(204).send();
  });
}
