# Design - 0000001-core-api-skeleton

## Feature
- Problem: the prototype has no API yet for partners to build against.
- Adoption mode: greenfield. Signal: `src/` holds only its README.
- Feature ID: 0000001-core-api-skeleton
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As a partner developer, I call a documented products API. I then know the shapes the events will carry.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.1.0 to 0.2.0, a minor bump.

## Architecture Layer
- Latency: under 50 ms per call on a local run. Availability and scale: not applicable to a prototype.
- Security: no auth yet, bound to localhost by default. The schemas check each request body and refuse unknown fields. Data classification: fake data only.
- Observability: Fastify request logs to stdout in JSON. OpenTelemetry follows in 0000002.

## Engineering Layer
- Stack: TypeScript on Node.js 22 with type stripping, Fastify 5, `@fastify/swagger`, TypeScript for `tsc --noEmit`.
- Components: `core-api`.
- Layout: an npm workspace at the repo root, with each service under `src/{component-id}/`.
- `core-api`:
  - `src/app.ts` builds the Fastify app. `src/server.ts` starts it on `HOST` and `PORT`.
  - `src/products/` holds the schemas, the in-memory store, and the routes.
  - Routes: `POST /v1/products`, `GET /v1/products`, `GET /v1/products/{id}`, `PATCH /v1/products/{id}`, `DELETE /v1/products/{id}`.
  - A product has `id`, `sku`, `name`, `description`, `priceMinor`, `currency`, `status`, `createdAt`, and `updatedAt`.
  - Lists take `limit` from 1 to 100 and an opaque `cursor`, and return `items` and `nextCursor`.
  - Errors use RFC 9457 problem details. A duplicate `sku` returns 409.
  - `GET /openapi.json` serves the spec. `GET /health` returns `ok`.
- Tests: `tests/system/*.test.ts` start the app on a random port and call it with `fetch`.
- CI: a new `app-tests` job runs `npm ci` and `npm test`.
- `product.yml` sets `baselineCommand` to `npm test`.

## Component Paths
- src/core-api/
- package.json
- package-lock.json
- tsconfig.json
- .github/workflows/
- .gitignore
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-004 in the brief.
- Out: other resources, events, telemetry, and auth.
- Deferred: auth on the core API.

## Assumptions
- Node.js type stripping covers the service code. Impact if wrong: add a `tsc` build step.

## Risks
- The spec drifts from the routes. Likelihood low, impact medium. Mitigation: the spec comes from the route schemas, and a test checks it lists each route.

## Dependencies
- Upstream: none.
- Downstream: 0000002 to 0000008.
- Approved dependencies: `fastify`, `@fastify/swagger`, `typescript`, `@types/node`.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 07:10 PM UTC
