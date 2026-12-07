// Starts core-api. HOST and PORT set the address; the default binds to localhost only.
// KAFKA_BROKERS, a comma-separated list, sends product events to Kafka.
import { buildApp } from "./app.ts";
import { KafkaPublisher } from "./events/kafka.ts";

const brokers = process.env.KAFKA_BROKERS?.split(",").filter(Boolean);
const publisher = brokers?.length ? new KafkaPublisher(brokers) : undefined;
const app = await buildApp({ logger: true }, { publisher });
await app.listen({ host: process.env.HOST ?? "127.0.0.1", port: Number(process.env.PORT ?? 3000) });
