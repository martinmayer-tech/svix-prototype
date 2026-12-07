# Design - 0000003-kafka-to-svix

## Feature
- Problem: API changes reach no partner. Nothing carries an event from `core-api` to Svix.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds two runs.
- Feature ID: 0000003-kafka-to-svix
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As a partner, I get a webhook with a known payload shape for each product change.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.3.0 to 0.4.0, a minor bump.

## Architecture Layer
- Latency: under 5 seconds from API call to Svix message on a warm stack.
- Security: `stack-env.mjs` makes `SVIX_JWT_SECRET` and signs `SVIX_API_TOKEN` itself. Both stay in `.env.local`, mode 600. Every port binds to `127.0.0.1`. Data classification: fake data only.
- Observability: `core-api` and `event-relay` use the telemetry package. Kafka headers carry the trace context. Svix sends its traces to the Collector, which forwards them to OpenObserve.

## Engineering Layer
- Stack: `deploy/compose.yaml` adds these services:
  - `kafka`: `apache/kafka:3.9.1`, KRaft, on `127.0.0.1:9092`.
  - `svix-db`: `postgres:16-alpine`, with a random password from `.env.local`.
  - `svix`: `svix/svix-server:v1.105.0` on `127.0.0.1:8071`, memory queue and cache.
  - `otel-collector`: `otel/opentelemetry-collector:0.140.0`. It takes OTLP gRPC from Svix and exports OTLP HTTP to OpenObserve with Basic auth.
- `stack-env.mjs` adds any missing key to an existing `.env.local` and keeps the others.
- Events, owned by `core-api`:
  - Envelope: `id` (`evt_` plus 12 characters), `type`, `occurredAt`, and `data`.
  - `product.created`: `data.product`.
  - `product.updated`: `data.product` and `data.changed`, the list of changed fields.
  - `product.deleted`: `data.id` and `data.sku`.
  - JSON Schemas in `src/core-api/src/events/schemas.ts`, exported as `@svix-prototype/core-api/events`.
- Publishing: `core-api` publishes after each store write, to topic `core-api.product-events`, keyed by product id. With no `KAFKA_BROKERS`, a memory publisher keeps events in process.
- Relay, `src/event-relay`:
  - At start, it upserts each event type in Svix with its schema.
  - Consumer group `event-relay`. For each record, it checks the payload with Ajv.
  - It sends a valid event to each Svix application, with `eventId` set to the event id. A 409 counts as sent.
  - An invalid event goes to the log and the `relay.events.rejected` counter.
- Tests:
  - `core-api` system tests read the memory publisher.
  - `event-relay` tests use a fake Svix server and call the record handler.
  - `npm run test:stack` runs the whole path against the live stack. CI job `stack-tests` runs it after `docker compose up`.

## Component Paths
- src/core-api/
- src/event-relay/
- src/telemetry/
- deploy/
- scripts/
- tests/
- .github/workflows/ravintio.yml
- package.json
- package-lock.json
- tsconfig.json
- .gitignore
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-004 in the brief.
- Out: partner endpoints and the portal.
- Deferred: an outbox and a dead-letter topic.

## Assumptions
- Each event goes to every partner application. Impact if wrong: the relay filters by a partner list later.

## Risks
- A publish fails after the store write, and the API loses the event. Likelihood low, impact medium. Mitigation: the error goes to the log and a counter. A later feature may add an outbox.
- `kafkajs` has no recent release. Likelihood low, impact low. Mitigation: the publisher and consumer sit behind small modules.
- The stack is slow to start in CI. Likelihood medium, impact low. Mitigation: health checks and a start wait.

## Dependencies
- Upstream: 0000001 and 0000002.
- Downstream: 0000004 partner receiver, 0000005 portal.
- Approved dependencies: `kafkajs`, `svix`, `ajv`, `@opentelemetry/instrumentation-kafkajs`, and the four images above.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 08:34 PM UTC
