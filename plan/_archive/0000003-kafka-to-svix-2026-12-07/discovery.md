---
title: "Discovery - 0000003-kafka-to-svix"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000003-kafka-to-svix

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds two runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 3771286 plus the PR 30 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.3.0` from `product.yml`.
- Backlog: empty.
- Baseline: 11 tests, 0 failures in a clean clone.

## Pack findings that bear on this run

- Self-hosted Svix 1.105.0 ran here with Postgres 16, a memory queue, and a memory cache. Its health check passed.
- A Svix token made in Node worked. It is an HS256 JWT with issuer `svix-server` and the default org id, signed with `SVIX_JWT_SECRET`.
- The Svix API created an event type with a JSON schema, an application, and a message. A second message with the same `eventId` returned 409.
- Svix does not check a payload against its event-type schema. A payload of the wrong shape returned 202.
- Svix exported 6 spans over OTLP gRPC to an OTel Collector. It sends no auth header, so it cannot write to OpenObserve direct.
- The core Collector image `otel/opentelemetry-collector:0.140.0` is 204 MB.
- Kafka 3.9.1 in KRaft mode ran as one container. `kafkajs` 2.2.4 created a topic, produced, and consumed in 3.4 seconds after a cold start.
- `kafkajs` has had no release since 2023. The Confluent client needs a native binary download.
- `@opentelemetry/instrumentation-kafkajs` 0.35.1 supports `kafkajs` 2.
