// Feeds Kafka records to the relay. The consumer group commits a record only after the relay handles it.
import { Kafka, logLevel, type Consumer } from "kafkajs";
import { PRODUCT_EVENTS_TOPIC } from "@svix-prototype/core-api/events";
import type { Relay } from "./relay.ts";

export async function startConsumer(opts: { brokers: string[]; relay: Relay; groupId?: string }): Promise<Consumer> {
  const kafka = new Kafka({ clientId: "event-relay", brokers: opts.brokers, logLevel: logLevel.WARN });
  const admin = kafka.admin();
  await admin.connect();
  try {
    // kafkajs logs an error for a topic that exists, so check the list first.
    if (!(await admin.listTopics()).includes(PRODUCT_EVENTS_TOPIC)) {
      await admin.createTopics({ topics: [{ topic: PRODUCT_EVENTS_TOPIC, numPartitions: 3 }], waitForLeaders: true });
    }
  } finally {
    await admin.disconnect();
  }
  const consumer = kafka.consumer({ groupId: opts.groupId ?? "event-relay" });
  await consumer.connect();
  await consumer.subscribe({ topic: PRODUCT_EVENTS_TOPIC, fromBeginning: true });
  await consumer.run({
    eachMessage: async ({ message }) => {
      await opts.relay.handle(message.value?.toString("utf8") ?? "");
    },
  });
  return consumer;
}
