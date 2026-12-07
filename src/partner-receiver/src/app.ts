// Builds the partner-receiver Fastify app (0000004 REQ-001, REQ-002, ADR-0006).
// Each webhook passes three checks in order: the auth option, the Svix signature, and the event schema.
import { createHash, timingSafeEqual } from "node:crypto";
import swagger from "@fastify/swagger";
import Fastify, { type FastifyReply, type FastifyRequest } from "fastify";
import { Webhook } from "svix";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { metrics } from "@opentelemetry/api";
import { eventTypes } from "@svix-prototype/core-api/events";

export type AuthMode = "none" | "bearer" | "api-key" | "basic";

export interface ReceiverConfig {
  partnerId: string;
  webhookSecret: string;
  authMode: AuthMode;
  // The bearer token, the API key, or `user:password`.
  authValue: string;
}

export interface StoredWebhook {
  svixId: string;
  eventType: string;
  receivedAt: string;
  payload: unknown;
}

const TITLES: Record<number, string> = { 401: "Unauthorized", 404: "Not Found", 422: "Unprocessable Content", 500: "Internal Server Error" };

function problem(reply: FastifyReply, status: number, detail?: string) {
  return reply.code(status).type("application/problem+json")
    .send({ type: "about:blank", title: TITLES[status] ?? "Error", status, ...(detail ? { detail } : {}) });
}

// Compares two strings in constant time by comparing their digests.
function same(a: string, b: string): boolean {
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(a), digest(b));
}

function expectedHeader(config: ReceiverConfig): { name: string; value: string } | undefined {
  switch (config.authMode) {
    case "none": return undefined;
    case "bearer": return { name: "authorization", value: `Bearer ${config.authValue}` };
    case "api-key": return { name: "x-api-key", value: config.authValue };
    case "basic": return { name: "authorization", value: `Basic ${Buffer.from(config.authValue).toString("base64")}` };
  }
}

const storedWebhook = {
  type: "object",
  required: ["svixId", "eventType", "receivedAt", "payload"],
  properties: {
    svixId: { type: "string" },
    eventType: { type: "string", enum: Object.keys(eventTypes) },
    receivedAt: { type: "string", format: "date-time" },
    payload: { type: "object", additionalProperties: true },
  },
} as const;

export async function buildApp(config: ReceiverConfig, opts: { logger?: boolean } = {}) {
  if (!["none", "bearer", "api-key", "basic"].includes(config.authMode)) throw new Error(`unknown AUTH_MODE ${config.authMode}`);
  if (config.authMode !== "none" && !config.authValue) throw new Error("AUTH_VALUE is empty");
  const app = Fastify({ logger: opts.logger ?? false });
  const webhook = new Webhook(config.webhookSecret);
  const auth = expectedHeader(config);
  const store = new Map<string, StoredWebhook>();

  const ajv = new Ajv2020({ strict: false, allErrors: true });
  addFormats.default(ajv);
  const validators = new Map<string, ValidateFunction>(Object.entries(eventTypes).map(([name, def]) => [name, ajv.compile(def.schema)]));

  const meter = metrics.getMeter("partner-receiver");
  const received = meter.createCounter("webhooks.received", { description: "Webhooks accepted" });
  const refused = meter.createCounter("webhooks.refused", { description: "Webhooks refused, by reason" });

  await app.register(swagger, {
    openapi: {
      openapi: "3.1.0",
      info: { title: `Partner receiver (${config.partnerId})`, version: "0.5.0", description: "Receives Svix webhooks for one partner." },
    },
  });
  app.get("/openapi.json", { schema: { hide: true } }, async () => app.swagger());
  app.get("/health", { schema: { hide: true } }, async () => ({ status: "ok", partner: config.partnerId }));

  app.get("/v1/webhooks", {
    schema: {
      summary: "List received webhooks, newest first",
      operationId: "listWebhooks",
      response: { 200: { type: "object", required: ["items"], properties: { items: { type: "array", items: storedWebhook } } } },
    },
  }, async () => ({ items: [...store.values()].reverse() }));

  // The signature covers the exact bytes, so this scope keeps the body as a string.
  await app.register(async (scope) => {
    scope.addContentTypeParser("application/json", { parseAs: "string" }, (_req, body, done) => done(null, body));
    scope.post("/webhooks/svix", {
      // The schema documents the body. The handler checks it after the signature.
      validatorCompiler: () => () => true,
      schema: {
        summary: "Receive one Svix webhook",
        operationId: "receiveWebhook",
        description: "Checks the auth option, then the Svix signature, then the event type's schema.",
        headers: {
          type: "object",
          required: ["svix-id", "svix-timestamp", "svix-signature"],
          properties: { "svix-id": { type: "string" }, "svix-timestamp": { type: "string" }, "svix-signature": { type: "string" } },
        },
        body: { oneOf: Object.values(eventTypes).map((def) => def.schema) },
        response: { 204: { type: "null", description: "Accepted, or a retry of an accepted webhook" } },
      },
    }, async (req: FastifyRequest, reply: FastifyReply) => {
      const refuse = (status: number, reason: string, detail?: string) => {
        refused.add(1, { reason });
        req.log.warn({ reason, svixId: req.headers["svix-id"] }, "webhook refused");
        return problem(reply, status, detail);
      };
      if (auth) {
        const given = req.headers[auth.name];
        if (typeof given !== "string" || !same(given, auth.value)) return refuse(401, "auth");
      }
      const raw = typeof req.body === "string" ? req.body : "";
      let payload: any;
      try {
        // verify throws on a bad signature or an old timestamp. It returns no payload in this SDK version.
        webhook.verify(raw, {
          "svix-id": String(req.headers["svix-id"] ?? ""),
          "svix-timestamp": String(req.headers["svix-timestamp"] ?? ""),
          "svix-signature": String(req.headers["svix-signature"] ?? ""),
        });
        payload = JSON.parse(raw);
      } catch {
        return refuse(401, "signature");
      }
      const check = validators.get(payload?.type);
      if (!check) return refuse(422, "event-type", `No event type ${String(payload?.type)}.`);
      const event = payload as { id: string; type: string };
      if (!check(payload)) return refuse(422, "schema", ajv.errorsText(check.errors));

      const svixId = String(req.headers["svix-id"]);
      if (!store.has(svixId)) {
        store.set(svixId, { svixId, eventType: event.type, receivedAt: new Date().toISOString(), payload });
        received.add(1, { "event.type": event.type });
        req.log.info({ svixId, eventType: event.type, eventId: event.id }, "webhook received");
      }
      return reply.code(204).send();
    });
  });

  app.setNotFoundHandler((req, reply) => problem(reply, 404, `No route ${req.method} ${req.url}.`));
  return app;
}
