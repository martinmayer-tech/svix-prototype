---
title: "ADR 0003: Core API on Fastify with schema-first OpenAPI"
summary: "core-api runs Fastify 5 on Node.js 22 type stripping, builds its OpenAPI spec from route schemas, and tests over HTTP with node:test."
status: "accepted"
component: "core-api"
version: "0.2.0"
---
# ADR-0003 - Core API on Fastify with schema-first OpenAPI

**Skill:** plan
**Feature:** 0000001-core-api-skeleton
**Component:** core-api
**Decided by:** agent
**Date:** 2026-12-07

## Context

The prototype needs a partner-facing CRUD API with an OpenAPI contract and system API tests. The north star rules out databases for the prototype's own data.

## Decision

- Fastify 5 with JSON Schema on each route. `@fastify/swagger` builds the OpenAPI 3.1 document from those schemas.
- Node.js 22 runs the TypeScript files directly. `tsc --noEmit` checks types, with no build output.
- An npm workspace at the root, with one package per service under `src/`.
- System tests use `node:test` and `fetch` against the running app on a random port.
- Errors follow RFC 9457. Lists use cursor paging.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Express with a hand-written spec | Familiar | The spec drifts from the code | Schema-first keeps one source |
| NestJS | Rich structure | Heavy for a prototype, and needs a build | Too much for the slice |
| Vitest or Jest | Rich runners | One more dependency per service | `node:test` covers system tests |

## Affected Components

| Component | Impact |
|-----------|--------|
| core-api | New service, workspace, and CI job |

## Consequences

**Positive:**
- One schema drives validation and the spec.

**Negative:**
- Type stripping allows erasable syntax only, so no enums or namespaces.

**Risks:**
- A Node.js change to type stripping. The `tsc` check catches it early.

## Related ADRs

- ADR-0002 - related-to

## Supersedes

- None

## Superseded By

- None
