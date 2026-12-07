# Feature Brief - Partner receiver

## Business Goal

Each partner needs an API that receives our webhooks safely. This slice builds that receiver. It checks the Svix signature, the partner's chosen auth option, and the payload shape of each event type.

## Features

- F-001: a new `partner-receiver` service takes webhooks at `POST /webhooks/svix`. One process runs per partner.
- F-002: it checks the auth option first: none, bearer token, API key, or basic auth. Then it checks the Svix signature and the payload schema of the event type.
- F-003: it keeps each accepted webhook in memory once per `svix-id`, and lists them at `GET /v1/webhooks`.
- F-004: the `core-api` OpenAPI spec gains a `webhooks` section with each event type's payload.
- F-005: a stack test registers two receivers in Svix with different auth options, then proves delivery and a refused delivery.

## Waves

One wave.

## Target Architecture

### Components

- `partner-receiver`: new, one process per partner.
- `core-api`: its spec documents the webhooks.

### Data Ownership

- `partner-receiver` owns the webhooks it received, in memory.

### Integration Points

- Svix delivers over HTTP to each receiver, with the Svix headers and the endpoint's auth header.

## Stack

Fastify, the `svix` SDK `Webhook` class, Ajv, the event schemas from `core-api`.

## Scope Boundaries

### In Scope

- The receiver, the spec's `webhooks`, and the stack test.

### Out of Scope

- The portal that registers endpoints comes with 0000005. The partner BFF and site come with 0000006.

### Deferred

- Secret rotation with two secrets at once.

## Non-Functional Requirements

- The receiver answers a webhook within 200 ms, so Svix sees no time-out.
- A webhook with a bad signature or auth never reaches the store.

## Constraints and Assumptions

### Constraints

- No secret in git or a log. Tests make their own secrets.

### Assumptions

- Svix sends the auth header that the endpoint holds. Discovery showed this with `setHeaders`.

## Scenario Paths

1. Happy path: a signed webhook with the right auth and shape gets 204 and lands in the store.
2. Retry: Svix sends the same `svix-id` again, and the receiver answers 204 and stores nothing new.
3. Error path: wrong auth gets 401, a bad signature gets 401, and a bad shape gets 422.
4. Live path: Svix delivers a product event to two receivers, and refuses none. A third endpoint with the wrong token shows a failed attempt in Svix.

## Acceptance Criteria

- AC-1: the receiver refuses a webhook with the wrong auth or signature, with 401, and stores nothing.
- AC-2: the receiver refuses a payload that does not match its event type's schema, with 422.
- AC-3: the receiver stores each `svix-id` once and lists the webhooks at `GET /v1/webhooks`.
- AC-4: the `core-api` spec lists `product.created`, `product.updated`, and `product.deleted` under `webhooks`.
- AC-5: live, Svix delivers a product event to two receivers with different auth options.
