---
title: "ADR 0005: Kafka to Svix event path"
summary: "core-api publishes typed product events to Kafka with kafkajs. A relay checks each one and sends it to each Svix application, keyed for idempotency."
status: "proposed"
component: "event-relay"
version: "0.4.0"
---
# ADR-0005 - Kafka to Svix event path

**Skill:** plan
**Feature:** 0000003-kafka-to-svix
**Component:** event-relay
**Decided by:** agent
**Date:** 2026-12-07

## Context

The human asked for Kafka on the API side, with each webhook in its own payload shape. Discovery ran Kafka, self-hosted Svix, and a Collector here.

## Decision

- `kafkajs` 2.2.4 produces and consumes. It is pure JavaScript.
- `core-api` owns the event schemas. One topic, `core-api.product-events`, keyed by product id, keeps per-product order.
- A separate `event-relay` service registers the Svix event types, checks each payload with Ajv, and sends it with `eventId` set to the event id.
- Svix runs self-hosted with its own Postgres. `stack-env.mjs` signs its API token in Node.
- An OTel Collector forwards Svix traces to OpenObserve, because Svix sends OTLP gRPC with no auth header. This amends ADR-0004 for Svix only.
- Publishing runs after the store write, with no outbox.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Confluent `kafka-javascript` | Maintained, librdkafka speed | Native binary download at install | Pure JavaScript installs anywhere |
| Publish to Svix from `core-api` | One fewer service | No Kafka, against the human's request | The human asked for Kafka |
| Svix channels per partner | Svix filters for us | Needs partner data this slice lacks | Each event goes to every partner for now |
| Transactional outbox | No lost events | Needs a store, which the north star limits | A prototype with fake data |

## Affected Components

| Component | Impact |
|-----------|--------|
| event-relay | New service, topic, and four containers |

## Consequences

**Positive:**
- Each event type has a schema in one place, and Svix never gets a bad payload.

**Negative:**
- `kafkajs` has had no release since 2023.

**Risks:**
- A failed publish loses one event. The log and a counter show it.

## Related ADRs

- ADR-0002 - related-to
- ADR-0004 - amends

## Supersedes

- None

## Superseded By

- None
