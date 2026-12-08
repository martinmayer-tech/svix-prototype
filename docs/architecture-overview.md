# Architecture Overview

> This doc describes the system as it is. Its manifest in `docs/manifest/` fixes its scope.

## System Summary

The Svix prototype proves Svix for partner webhooks. `core-api` serves the partner-facing CRUD API for products, categories, customers, and orders, with an OpenAPI 3.1 spec. `core-api` publishes each change to Kafka. `event-relay` sends each event to a self-hosted Svix server for every partner application. Svix delivers signed webhooks to each partner's `partner-receiver`, which checks auth, signature, and payload shape. Partners register their endpoints and auth options in `partner-portal`, a server-rendered website over the Svix API. Each partner also runs `partner-bff`, which reads its receiver, builds a product mirror, and serves `partner-site`. The `svix-lab` component proves Svix behaviour with live experiments, and holds a knowledge base and a quiz bank that cite them. The `telemetry` library sends traces, logs, and metrics to a local OpenObserve. The `ravintio-north-star/` folder holds the RAVINTIO North Star pack, a tooling dependency. Its source lives in the `RAVINTIO/north-star` repo. The pack runs the pipeline and holds no product code.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| core-api | microservice | Products, categories, customers, and orders with link checks, filters, and paging. OpenAPI spec at `/openapi.json`, problem details | active |
| event-relay | microservice | Kafka consumer that sends each event to Svix | active |
| partner-receiver | microservice | One partner's webhook API with auth, signature, and schema checks | active |
| partner-bff | microservice | One partner's BFF: feed, summary, and product mirror with a sync check against core-api, on port 3400 | active |
| partner-site | web app | One partner's website, served by its BFF, that polls the feed and the mirror | active |
| partner-portal | web app | Partner sign-in, endpoint registration with auth options, and the event type catalogue on port 3300 | active |
| svix-lab | library | Live Svix experiments with a cited knowledge base and quiz bank, run by `npm run test:lab` | active |
| telemetry | library | Starts OpenTelemetry in each service and exports over OTLP HTTP | active |
| OpenObserve | backend, Docker | Stores traces, logs, and metrics on `127.0.0.1:5080` | active |
| Kafka | broker, Docker | Topic `core-api.product-events` on `127.0.0.1:9092` | active |
| Svix server | webhook service, Docker | Event types, partner applications, messages, and delivery on `127.0.0.1:8071` | active |
| OTel Collector | Docker | Forwards Svix traces to OpenObserve | active |

## Communication Patterns

```mermaid
flowchart LR
    P[Partner client] -->|HTTP JSON| A[core-api]
    A --> M[(In-memory store)]
    A -->|events of every resource| K[(Kafka)]
    K --> R[event-relay]
    R -->|Svix SDK| S[Svix server]
    S --> SD[(Postgres for Svix)]
    S -->|signed webhooks| PR[partner-receiver per partner]
    B[Partner browser] -->|HTML forms| PP[partner-portal]
    PP -->|Svix SDK, partner app only| S
    PP -->|OTLP HTTP via telemetry| O
    PB[Partner site in browser] -->|fetch /api| BF[partner-bff per partner]
    BF -->|GET /v1/webhooks| PR
    BF -->|GET /v1/products/id| A
    BF -->|OTLP HTTP via telemetry| O
    S -->|OTLP gRPC| C[Collector]
    C --> O
    A -->|OTLP HTTP via telemetry| O[OpenObserve]
    R -->|OTLP HTTP via telemetry| O
```

## Data Ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| products, categories, customers, and orders, in memory | core-api | partner clients through the API |
| events of every resource, topic `core-api.product-events` | core-api | event-relay |
| received webhooks, in memory | partner-receiver | partner-bff |
| applications, endpoints, event types, messages, attempts | Svix server, in its own Postgres | event-relay, partner-portal |
| portal sessions, signed cookies | partner-portal | the partner's browser |
| knowledge base and quiz bank files | svix-lab | the human and the agent |
| telemetry, `openobserve-data` volume | OpenObserve | the operator |

## External Dependencies

| Dependency | Type | Components That Use It |
|-----------|------|----------------------|
| Fastify 5 and `@fastify/swagger` | npm | core-api |
| OpenTelemetry JS SDK and `@fastify/otel` | npm | telemetry |
| `openobserve/openobserve:v1.2.0` | Docker image | the local stack |
| `kafkajs` | npm | core-api, event-relay |
| `svix` SDK | npm | event-relay, partner-portal |
| `@fastify/cookie`, `@fastify/formbody` | npm | partner-portal |
| `@playwright/test`, `@axe-core/playwright` | npm, dev only | browser tests |
| `apache/kafka:3.9.1`, `svix/svix-server:v1.105.0`, `postgres:16-alpine`, `otel/opentelemetry-collector:0.140.0` | Docker images | the local stack |

## Key Architectural Decisions

- ADR-0001: eight thin features, from this API to an end-to-end Playwright run.
- ADR-0002: self-hosted Svix, Kafka, TypeScript, and Docker Compose.
- ADR-0003: Fastify with schema-first OpenAPI, and system tests over HTTP.
- ADR-0004: OpenObserve as the local OpenTelemetry backend.
- ADR-0005: the Kafka to Svix event path, with a Collector for Svix traces.
- ADR-0006: partner receiver checks and auth options.
- ADR-0007: a server-rendered partner portal over the Svix API.
- ADR-0008: a partner BFF with a product mirror and a static site.
- ADR-0009: related resources, order status steps, and one event per change.
- ADR-0010: one journey test, and a guide for the Mac run.
- ADR-0011: eight features to learn Svix through live experiments.
- ADR-0012: a lab of live experiments as the source of Svix knowledge.
- ADR-0013: signatures proved by hand, with Ed25519, and with the SDK.
- ADR-0014: delivery proved with a capture server that answers by plan.
- ADR-0015: routing proved with throwaway event types and a control endpoint.
- ADR-0016: endpoint options and portal scope proved with tokens kept in memory.
