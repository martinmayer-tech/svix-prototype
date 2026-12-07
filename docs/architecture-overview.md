# Architecture Overview

> This doc describes the system as it is. Its manifest in `docs/manifest/` fixes its scope.

## System Summary

The Svix prototype proves Svix for partner webhooks. `core-api` serves the partner-facing CRUD API with an OpenAPI 3.1 spec. The `telemetry` library sends its traces, logs, and metrics to a local OpenObserve. The `ravintio-north-star/` folder holds the RAVINTIO North Star pack, a tooling dependency. Its source lives in the `RAVINTIO/north-star` repo. The pack runs the pipeline and holds no product code.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| core-api | microservice | Products CRUD, OpenAPI spec at `/openapi.json`, problem details | active |
| telemetry | library | Starts OpenTelemetry in each service and exports over OTLP HTTP | active |
| OpenObserve | backend, Docker | Stores traces, logs, and metrics on `127.0.0.1:5080` | active |

## Communication Patterns

```mermaid
flowchart LR
    P[Partner client] -->|HTTP JSON| A[core-api]
    A --> M[(In-memory store)]
    A -->|OTLP HTTP via telemetry| O[OpenObserve]
```

## Data Ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| products, in memory | core-api | none yet |
| telemetry, `openobserve-data` volume | OpenObserve | the operator |

## External Dependencies

| Dependency | Type | Components That Use It |
|-----------|------|----------------------|
| Fastify 5 and `@fastify/swagger` | npm | core-api |
| OpenTelemetry JS SDK and `@fastify/otel` | npm | telemetry |
| `openobserve/openobserve:v1.2.0` | Docker image | the local stack |

## Key Architectural Decisions

- ADR-0001: eight thin features, from this API to an end-to-end Playwright run.
- ADR-0002: self-hosted Svix, Kafka, TypeScript, and Docker Compose.
- ADR-0003: Fastify with schema-first OpenAPI, and system tests over HTTP.
- ADR-0004: OpenObserve as the local OpenTelemetry backend.
