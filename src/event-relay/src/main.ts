// Starts event-relay. It needs KAFKA_BROKERS, SVIX_SERVER_URL, and SVIX_API_TOKEN.
import pino from "pino";
import { SvixTarget } from "./svix-target.ts";
import { Relay } from "./relay.ts";
import { startConsumer } from "./consumer.ts";

const log = pino({ name: "event-relay" });
const need = (name: string) => {
  const value = process.env[name];
  if (!value) {
    log.error({ variable: name }, "missing setting");
    process.exit(1);
  }
  return value;
};

const relay = new Relay({ target: new SvixTarget({ serverUrl: need("SVIX_SERVER_URL"), token: need("SVIX_API_TOKEN") }), log });
await relay.start();
const consumer = await startConsumer({ brokers: need("KAFKA_BROKERS").split(","), relay });
log.info({ topic: "core-api.product-events" }, "event-relay consuming");

const stop = async () => {
  await consumer.disconnect();
  process.exit(0);
};
process.once("SIGTERM", stop);
process.once("SIGINT", stop);
