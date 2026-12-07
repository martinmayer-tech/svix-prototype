# Feature Brief - Core API skeleton

## Business Goal

Partners will consume events from our API. The first slice gives that API a tested shape: one resource, a published OpenAPI spec, and system tests that call it over HTTP.

## Features

- F-001: `src/core-api` serves CRUD for products under `/v1/products`, from an in-memory store.
- F-002: the service publishes its OpenAPI 3.1 spec at `/openapi.json`, built from the route schemas.
- F-003: errors use RFC 9457 problem details, and list calls page with `limit` and `cursor`.
- F-004: system API tests start the service and call it over HTTP. CI runs them on every PR.

## Waves

One wave.

## Target Architecture

### Components

- `core-api`: a Fastify service in TypeScript.

### Data Ownership

- `core-api` owns products, held in memory.

### Integration Points

None yet. Kafka events come in 0000003.

## Stack

TypeScript on Node.js 22, Fastify 5, `@fastify/swagger`, `node:test`.

## Scope Boundaries

### In Scope

- Products CRUD, the spec, problem details, paging, and the tests.

### Out of Scope

- Other resources (0000007), events (0000003), and telemetry (0000002).

### Deferred

- Auth on the core API. The partner portal adds auth in 0000005.

## Non-Functional Requirements

- Every route has a request and response schema in the spec.
- The test suite runs in under 30 seconds.

## Constraints and Assumptions

### Constraints

- No database. Data lives in memory and resets on restart.

### Assumptions

- Node.js 22 type stripping covers the TypeScript the service uses. If wrong, the service adds a build step.

## Scenario Paths

1. Happy path: create, read, list, update, and delete a product.
2. First-run path: the store starts empty, and a list returns no items.
3. Error path: a bad body returns 400, and an unknown id returns 404, both as problem details.
4. Cross-session continuity: none. The store resets on restart by design.

## Acceptance Criteria

- AC-1: CRUD calls on `/v1/products` return the documented status codes and bodies.
- AC-2: `/openapi.json` is a valid OpenAPI 3.1 document that lists every route.
- AC-3: errors return `application/problem+json`, and lists page with `limit` and `cursor`.
- AC-4: `npm test` runs the system tests, and a CI job runs them on every PR.
