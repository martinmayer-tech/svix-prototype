// Event publishing for core-api (0000003 REQ-002).
import { newId } from "../products/store.ts";
import type { EventType } from "./schemas.ts";

export interface ProductEvent {
  id: string;
  type: EventType;
  occurredAt: string;
  data: any;
}

export interface EventPublisher {
  publish(key: string, event: ProductEvent): Promise<void>;
  close(): Promise<void>;
}

export function newEvent(type: EventType, data: object): ProductEvent {
  return { id: newId("evt"), type, occurredAt: new Date().toISOString(), data };
}

// Keeps events in process. core-api uses it when KAFKA_BROKERS is not set, and tests read it.
export class MemoryPublisher implements EventPublisher {
  readonly events: { key: string; event: ProductEvent }[] = [];
  async publish(key: string, event: ProductEvent) {
    this.events.push({ key, event });
  }
  async close() {}
}
