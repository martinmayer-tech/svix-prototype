// Turns each product event into a Svix message for each partner application (0000003 REQ-003).
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { metrics } from "@opentelemetry/api";
import { eventTypes } from "@svix-prototype/core-api/events";
import type { SvixTarget } from "./svix-target.ts";

export interface Log {
  info(obj: object, msg: string): void;
  warn(obj: object, msg: string): void;
  error(obj: object, msg: string): void;
}

export type Result = { outcome: "sent"; applications: number } | { outcome: "rejected"; reason: string };

export class Relay {
  #target: SvixTarget;
  #log: Log;
  #validators = new Map<string, ValidateFunction>();
  #sent = metrics.getMeter("event-relay").createCounter("relay.events.sent", { description: "Events sent to Svix" });
  #rejected = metrics.getMeter("event-relay").createCounter("relay.events.rejected", { description: "Events that failed their schema" });

  constructor(opts: { target: SvixTarget; log: Log }) {
    this.#target = opts.target;
    this.#log = opts.log;
    const ajv = new Ajv2020({ strict: false, allErrors: true });
    addFormats.default(ajv);
    for (const [name, def] of Object.entries(eventTypes)) this.#validators.set(name, ajv.compile(def.schema));
  }

  async start(): Promise<void> {
    await this.#target.registerEventTypes();
    this.#log.info({ eventTypes: [...this.#validators.keys()] }, "event types registered");
  }

  // Throws when Svix fails, so the consumer does not commit and Kafka delivers the record again.
  async handle(raw: string): Promise<Result> {
    let event: any;
    try {
      event = JSON.parse(raw);
    } catch {
      return this.#reject("the record is not JSON", undefined);
    }
    const check = this.#validators.get(event?.type);
    if (!check) return this.#reject(`no event type ${String(event?.type)}`, event);
    if (!check(event)) return this.#reject(check.errors?.map((e) => `${e.instancePath} ${e.message}`).join("; ") ?? "invalid", event);
    return this.#send(event as { id: string; type: string } & Record<string, unknown>);
  }

  async #send(event: { id: string; type: string } & Record<string, unknown>): Promise<Result> {
    const apps = await this.#target.applicationIds();
    for (const app of apps) {
      await this.#target.send(app, { eventType: event.type, eventId: event.id, payload: event });
    }
    this.#sent.add(1, { "event.type": event.type });
    this.#log.info({ eventId: event.id, eventType: event.type, applications: apps.length }, "event sent to Svix");
    return { outcome: "sent", applications: apps.length };
  }

  #reject(reason: string, event: any): Result {
    this.#rejected.add(1, { "event.type": String(event?.type ?? "unknown") });
    this.#log.warn({ eventId: event?.id, reason }, "event rejected");
    return { outcome: "rejected", reason };
  }
}
