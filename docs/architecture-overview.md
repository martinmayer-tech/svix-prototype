# Architecture Overview

> This doc describes the system as it is. Its manifest in `docs/manifest/` fixes its scope.

## System Summary

The Svix prototype proves Svix for partner webhooks. `core-api` serves the partner-facing CRUD API with an OpenAPI 3.1 spec. The `ravintio-north-star/` folder holds the RAVINTIO North Star pack, a tooling dependency. Its source lives in the `RAVINTIO/north-star` repo. The pack runs the pipeline and holds no product code.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| core-api | microservice | Products CRUD, OpenAPI spec at `/openapi.json`, problem details | active |

## Communication Patterns

```mermaid
flowchart LR
    P[Partner client] -->|HTTP JSON| A[core-api]
    A --> M[(In-memory store)]
```

## Data Ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| products, in memory | core-api | none yet |

## External Dependencies

| Dependency | Type | Components That Use It |
|-----------|------|----------------------|
| Fastify 5 and `@fastify/swagger` | npm | core-api |

## Key Architectural Decisions

- ADR-0001: eight thin features, from this API to an end-to-end Playwright run.
- ADR-0002: self-hosted Svix, Kafka, TypeScript, and Docker Compose.
- ADR-0003: Fastify with schema-first OpenAPI, and system tests over HTTP.
