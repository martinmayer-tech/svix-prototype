// Publishes one event after a store write (ADR-0005). A failure goes to the log and a counter, and the call still succeeds.
import type { FastifyBaseLogger } from "fastify";
import { metrics } from "@opentelemetry/api";
import { newEvent, type EventPublisher } from "./publisher.ts";
import type { EventType } from "./schemas.ts";

export type Emit = (log: FastifyBaseLogger, key: string, type: EventType, data: object) => Promise<void>;

export function emitter(publisher: EventPublisher): Emit {
  const failed = metrics.getMeter("core-api").createCounter("events.publish_failed", { description: "Events that failed to publish" });
  return async (log, key, type, data) => {
    const event = newEvent(type, data);
    try {
      await publisher.publish(key, event);
    } catch (err) {
      failed.add(1, { "event.type": type });
      log.error({ err, eventId: event.id, eventType: type }, "event publish failed");
    }
  };
}
