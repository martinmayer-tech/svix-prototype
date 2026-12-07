# Design - 0000004-partner-receiver

## Feature
- Problem: no partner API receives the webhooks, and the payload shapes have no partner-facing spec.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds three runs.
- Feature ID: 0000004-partner-receiver
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As a partner, my API accepts only genuine webhooks in the documented shape.
- Expected behaviour: see AC-1 to AC-5 in the feature brief.
- Acceptance check: AC-1 to AC-5.
- Version: 0.4.0 to 0.5.0, a minor bump.

## Architecture Layer
- Latency: under 200 ms per webhook.
- Security:
  - Each request passes the auth option check, then `Webhook.verify`. The SDK also refuses a timestamp more than 5 minutes off.
  - The receiver compares secrets in constant time.
  - Failures return a problem body with no detail about which check failed.
  - Data classification: fake data only.
- Observability: the receiver uses the telemetry package. It counts `webhooks.received` and `webhooks.refused` by reason.

## Engineering Layer
- New component `src/partner-receiver`, Fastify, package `@svix-prototype/partner-receiver`.
- Settings, from the environment:
  - `PARTNER_ID`: the partner's name, used as the service name.
  - `WEBHOOK_SECRET`: the Svix endpoint signing secret, `whsec_` plus base64.
  - `AUTH_MODE`: `none`, `bearer`, `api-key`, or `basic`.
  - `AUTH_VALUE`: the token, the key, or `user:password`. `api-key` uses header `X-Api-Key`.
- Routes:
  - `POST /webhooks/svix`: check auth, then the signature, then the schema. Answer 204, or 401, or 422.
  - `GET /v1/webhooks`: the stored webhooks, newest first, with `svixId`, `eventType`, `receivedAt`, and `payload`.
  - `GET /openapi.json` and `GET /health`.
- The raw body goes to `Webhook.verify`, so the route reads the body as a string before it parses JSON.
- `core-api`: `/openapi.json` gains a `webhooks` section with one `post` per event type and its schema.
- Stack: `deploy/compose.yaml` maps `host.docker.internal` to the host gateway for Svix, so Svix reaches host processes on Linux.
- Stack test: two receivers on `0.0.0.0`, one with a bearer token and one with an API key. Svix gets each endpoint with its secret, event types, and auth header through `setHeaders`.
- Tests: system tests sign payloads with `Webhook.sign` and post them to a live receiver.

## Component Paths
- src/partner-receiver/
- src/core-api/
- src/event-relay/package.json
- deploy/
- tests/
- package.json
- package-lock.json
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-005 in the brief.
- Out: the portal, the BFF, and the site.
- Deferred: secret rotation.

## Assumptions
- Svix sends the auth header that the endpoint holds. Impact if wrong: the portal would sign the token into the URL instead.

## Risks
- The receiver binds to `0.0.0.0` in the stack test, so other hosts could reach it. Likelihood low, impact low. Mitigation: the default stays `127.0.0.1`, and only the test sets `HOST`.
- Body parsing changes the bytes, so signatures fail. Likelihood medium, impact high. Mitigation: the route keeps the raw string.

## Dependencies
- Upstream: 0000003 for the event schemas and the Svix stack.
- Downstream: 0000005 portal, 0000006 BFF and site.
- Approved dependencies: no new package. The receiver uses `fastify`, `svix`, `ajv`, and `ajv-formats`, which the repo already holds.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 08:53 PM UTC
