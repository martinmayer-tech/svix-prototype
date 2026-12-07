// /v1/customers CRUD routes (0000007 REQ-001). The app error handler turns a ConflictError into 409.
import type {} from "@fastify/swagger";
import type { FastifyInstance } from "fastify";
import type { Db } from "../db.ts";
import type { Emit } from "../events/emit.ts";
import { sendProblem } from "../problem.ts";
import { contains, sendPage } from "../lists.ts";
import { idParams } from "../products/schemas.ts";
import { customerInput, customerPatch, customerQuery, customerPage } from "./schemas.ts";
import { createCustomer, updateCustomer, deleteCustomer, type CustomerInput } from "./store.ts";

const ref = (id: string) => ({ $ref: `${id}#` });
const tags = ["customers"];

export async function customerRoutes(app: FastifyInstance, opts: { db: Db; emit: Emit }) {
  const { db, emit } = opts;

  app.post<{ Body: CustomerInput }>("/v1/customers", {
    schema: { tags, operationId: "createCustomer", body: customerInput, response: { 201: ref("Customer"), 400: ref("Problem"), 409: ref("Problem") } },
  }, async (req, reply) => {
    const created = createCustomer(db, req.body);
    await emit(req.log, created.id, "customer.created", { customer: created });
    return reply.code(201).header("location", `/v1/customers/${created.id}`).send(created);
  });

  app.get<{ Querystring: { limit: number; cursor?: string; country?: string; q?: string } }>("/v1/customers", {
    schema: { tags, operationId: "listCustomers", querystring: customerQuery, response: { 200: customerPage, 400: ref("Problem") } },
  }, async (req, reply) => {
    const { country, q } = req.query;
    return sendPage(reply, db.customers, req.query, (c) =>
      (country === undefined || c.country === country) && (contains(c.name, q) || contains(c.email, q)));
  });

  app.get<{ Params: { id: string } }>("/v1/customers/:id", {
    schema: { tags, operationId: "getCustomer", params: idParams, response: { 200: ref("Customer"), 404: ref("Problem") } },
  }, async (req, reply) => db.customers.get(req.params.id) ?? sendProblem(reply, 404, `No customer ${req.params.id}.`));

  app.patch<{ Params: { id: string }; Body: Partial<CustomerInput> }>("/v1/customers/:id", {
    schema: { tags, operationId: "updateCustomer", params: idParams, body: customerPatch, response: { 200: ref("Customer"), 400: ref("Problem"), 404: ref("Problem"), 409: ref("Problem") } },
  }, async (req, reply) => {
    const result = updateCustomer(db, req.params.id, req.body);
    if (!result) return sendProblem(reply, 404, `No customer ${req.params.id}.`);
    if (result.changed.length > 0) await emit(req.log, result.customer.id, "customer.updated", { customer: result.customer, changed: result.changed });
    return result.customer;
  });

  app.delete<{ Params: { id: string } }>("/v1/customers/:id", {
    schema: { tags, operationId: "deleteCustomer", params: idParams, response: { 204: { type: "null" }, 404: ref("Problem"), 409: ref("Problem") } },
  }, async (req, reply) => {
    const gone = deleteCustomer(db, req.params.id);
    if (!gone) return sendProblem(reply, 404, `No customer ${req.params.id}.`);
    await emit(req.log, gone.id, "customer.deleted", { id: gone.id });
    return reply.code(204).send();
  });
}
