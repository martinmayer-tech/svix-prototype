// /v1/orders routes (0000007 REQ-003). Orders have no PATCH and no delete. A status call moves them one step.
import type {} from "@fastify/swagger";
import type { FastifyInstance } from "fastify";
import { metrics } from "@opentelemetry/api";
import type { Db } from "../db.ts";
import type { Emit } from "../events/emit.ts";
import { sendProblem } from "../problem.ts";
import { sendPage } from "../lists.ts";
import { idParams } from "../products/schemas.ts";
import { orderInput, statusInput, orderQuery, orderPage } from "./schemas.ts";
import { createOrder, stepOrder, type OrderInput, type OrderStatus } from "./store.ts";

const ref = (id: string) => ({ $ref: `${id}#` });
const tags = ["orders"];

export async function orderRoutes(app: FastifyInstance, opts: { db: Db; emit: Emit }) {
  const { db, emit } = opts;
  const meter = metrics.getMeter("core-api");
  const placed = meter.createCounter("orders.created", { description: "Orders placed" });
  const stepped = meter.createCounter("orders.status_changed", { description: "Order status steps, by new status" });

  app.post<{ Body: OrderInput }>("/v1/orders", {
    schema: { tags, operationId: "createOrder", body: orderInput, response: { 201: ref("Order"), 400: ref("Problem"), 409: ref("Problem") } },
  }, async (req, reply) => {
    const created = createOrder(db, req.body);
    placed.add(1);
    await emit(req.log, created.id, "order.created", { order: created });
    return reply.code(201).header("location", `/v1/orders/${created.id}`).send(created);
  });

  app.get<{ Querystring: { limit: number; cursor?: string; status?: string; customerId?: string } }>("/v1/orders", {
    schema: { tags, operationId: "listOrders", querystring: orderQuery, response: { 200: orderPage, 400: ref("Problem") } },
  }, async (req, reply) => {
    const { status, customerId } = req.query;
    return sendPage(reply, db.orders, req.query, (o) =>
      (status === undefined || o.status === status) && (customerId === undefined || o.customerId === customerId));
  });

  app.get<{ Params: { id: string } }>("/v1/orders/:id", {
    schema: { tags, operationId: "getOrder", params: idParams, response: { 200: ref("Order"), 404: ref("Problem") } },
  }, async (req, reply) => db.orders.get(req.params.id) ?? sendProblem(reply, 404, `No order ${req.params.id}.`));

  app.post<{ Params: { id: string }; Body: { status: OrderStatus } }>("/v1/orders/:id/status", {
    schema: {
      tags, operationId: "changeOrderStatus", params: idParams, body: statusInput,
      response: { 200: ref("Order"), 400: ref("Problem"), 404: ref("Problem"), 409: ref("Problem") },
    },
  }, async (req, reply) => {
    const result = stepOrder(db, req.params.id, req.body.status);
    if (!result) return sendProblem(reply, 404, `No order ${req.params.id}.`);
    stepped.add(1, { "order.status": result.order.status });
    await emit(req.log, result.order.id, "order.status_changed", { order: result.order, from: result.from, to: result.order.status });
    return result.order;
  });
}
