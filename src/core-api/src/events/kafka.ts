// Publishes product events to Kafka with kafkajs (ADR-0005).
import { Kafka, logLevel, type Producer } from "kafkajs";
import type { EventPublisher, ProductEvent } from "./publisher.ts";
import { PRODUCT_EVENTS_TOPIC } from "./schemas.ts";

export class KafkaPublisher implements EventPublisher {
  #kafka: Kafka;
  #producer: Producer;
  #ready: Promise<void> | undefined;

  constructor(brokers: string[], clientId = "core-api") {
    this.#kafka = new Kafka({ clientId, brokers, logLevel: logLevel.WARN });
    this.#producer = this.#kafka.producer({ idempotent: true, maxInFlightRequests: 1 });
  }

  // Connects once, and makes the topic if it is missing.
  connect(): Promise<void> {
    this.#ready ??= (async () => {
      const admin = this.#kafka.admin();
      await admin.connect();
      try {
        // kafkajs logs an error for a topic that exists, so check the list first.
        if (!(await admin.listTopics()).includes(PRODUCT_EVENTS_TOPIC)) {
          await admin.createTopics({ topics: [{ topic: PRODUCT_EVENTS_TOPIC, numPartitions: 3 }], waitForLeaders: true });
        }
      } finally {
        await admin.disconnect();
      }
      await this.#producer.connect();
    })().catch((err) => {
      this.#ready = undefined;
      throw err;
    });
    return this.#ready;
  }

  async publish(key: string, event: ProductEvent) {
    await this.connect();
    await this.#producer.send({
      topic: PRODUCT_EVENTS_TOPIC,
      messages: [{ key, value: JSON.stringify(event), headers: { "event-type": event.type, "event-id": event.id } }],
    });
  }

  async close() {
    await this.#producer.disconnect();
  }
}
