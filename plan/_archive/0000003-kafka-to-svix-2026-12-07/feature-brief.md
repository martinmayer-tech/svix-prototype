# Feature Brief - Kafka to Svix

## Business Goal

Partners get a webhook for each change to the API's data. This slice carries each product change from `core-api` through Kafka into Svix. Each event type has its own payload shape.

## Features

- F-001: the local stack adds Kafka, Svix with its Postgres, and an OTel Collector for Svix telemetry.
- F-002: `core-api` publishes `product.created`, `product.updated`, and `product.deleted` events to Kafka. Each type has its own JSON Schema.
- F-003: a new `event-relay` service consumes the events. It registers the event types in Svix, checks each payload, and sends it as a Svix message to each partner application.
- F-004: a stack test runs the whole path, and a new CI job runs it with Docker Compose.

## Waves

One wave.

## Target Architecture

### Components

- `core-api`: publishes product events.
- `event-relay`: Kafka consumer and Svix sender.
- Svix server, Kafka, Postgres for Svix, and the Collector, all in Docker.

### Data Ownership

- `core-api` owns the products and the event schemas.
- Kafka holds the event log on topic `core-api.product-events`.
- Svix owns applications, event types, messages, and delivery attempts, in its own Postgres.

### Integration Points

- Kafka topic `core-api.product-events`, keyed by product id.
- The Svix REST API, through the official `svix` SDK.

## Stack

`kafkajs`, the `svix` SDK, Ajv, Kafka 3.9.1, Svix 1.105.0, Postgres 16, OTel Collector 0.140.0.

## Scope Boundaries

### In Scope

- Product events, the relay, the stack, and the stack test.

### Out of Scope

- Partner endpoints and portal. Those come with 0000004 and 0000005.

### Deferred

- An outbox for exactly-once publishing, and a dead-letter topic.

## Non-Functional Requirements

- An event reaches Svix within 5 seconds of the API call on a warm stack.
- A redelivered Kafka record makes no duplicate Svix message.

## Constraints and Assumptions

### Constraints

- No credentials in git. The Svix secret and token live in `.env.local`.

### Assumptions

- Each event goes to every partner application. If wrong, the relay filters by a partner list later.

## Scenario Paths

1. Happy path: a product create makes a `product.created` message in Svix for each partner application.
2. Redelivery: the relay sees the same record twice, and Svix keeps one message.
3. Error path: a payload fails its schema, and the relay logs it, counts it, and skips it.
4. No Kafka: `core-api` without `KAFKA_BROKERS` serves requests and publishes nothing.

## Acceptance Criteria

- AC-1: `npm run stack:up` starts Kafka, Svix, Postgres, the Collector, and OpenObserve, and `.env.local` gains a working Svix token.
- AC-2: each product change publishes one event whose payload matches its type's schema.
- AC-3: the relay registers each event type with its schema and sends each valid event to each partner application, once.
- AC-4: the stack test passes locally and in CI.
