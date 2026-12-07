# Event relay operations

`event-relay` moves product events from Kafka to Svix.

## Start

```sh
npm run stack:up
cd src/event-relay
set -a; . ../../.env.local; set +a
npm start
```

## Settings

| Variable | Meaning |
|----------|---------|
| `KAFKA_BROKERS` | Comma-separated Kafka brokers |
| `SVIX_SERVER_URL` | Base URL of the Svix server |
| `SVIX_API_TOKEN` | Svix API token. `stack-env.mjs` signs it with `SVIX_JWT_SECRET` |

## Behaviour

1. At start, the relay creates or updates `product.created`, `product.updated`, and `product.deleted` in Svix, each with its schema.
2. It joins consumer group `event-relay` on topic `core-api.product-events`.
3. For each record, it checks the event against its schema.
4. It sends a valid event to every Svix application. Svix keeps one message per event id, so a redelivered record adds nothing.
5. If Svix fails, the relay throws. Kafka then delivers the record again.

## Signals

- Counters: `relay.events.sent` and `relay.events.rejected`, by event type.
- Logs: `event sent to Svix` and `event rejected`, each with the event id.
- Traces: the consume span joins the `core-api` trace through the Kafka `traceparent` header.

## Tests

- `npm test -w @svix-prototype/event-relay` runs the relay against a fake Svix server.
- `npm run test:stack` from the repo root runs the whole path on the live stack.
