# Design - 0000006-partner-bff-site

## Feature
- Problem: partners have a receiver but no way to see or use what arrives.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds five runs.
- Feature ID: 0000006-partner-bff-site
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As a partner, I see the webhooks I received and the product catalogue they build, so I can trust the feed.
- Expected behaviour: see AC-1 to AC-5 in the feature brief.
- Acceptance check: AC-1 to AC-5.
- Version: 0.6.0 to 0.7.0, a minor bump.

## Architecture Layer
- Latency: each BFF call under 300 ms on a warm stack with 100 webhooks.
- Security:
  - The site builds the page with DOM calls and `textContent` only.
  - The BFF sends a Content Security Policy: `default-src 'none'`, with `script-src`, `style-src`, and `connect-src` set to `'self'`.
  - The BFF binds to `127.0.0.1` by default.
  - The BFF reads only its own partner's receiver.
  - Data classification: fake data only.
- Observability: the BFF uses the telemetry package. Its HTTP calls to the receiver and `core-api` join the request trace. A counter `bff.upstream.errors` counts failed upstream calls by upstream.

## Engineering Layer
- New component `src/partner-bff`, Fastify, package `@svix-prototype/partner-bff`, port 3400.
- New component `src/partner-site`, package `@svix-prototype/partner-site`, with `public/index.html`, `public/site.css`, and `public/app.js`.
- Settings: `PARTNER_ID`, `PARTNER_NAME`, `RECEIVER_URL`, `CORE_API_URL`, `HOST`, and `PORT`.
- BFF API:
  - `GET /api/partner`: the partner id and name.
  - `GET /api/feed`: the received webhooks, newest first, each with `svixId`, `eventType`, `eventId`, `occurredAt`, `receivedAt`, and a product summary.
  - `GET /api/products`: the mirror, sorted by sku, each with the product, the last event, and `sync`.
  - `GET /api/summary`: counts by event type and the last received time.
  - `GET /health`.
- Mirror: sort events by `occurredAt`, then apply them. Created and updated set the product. Deleted removes it.
- Sync: `in-sync` when `core-api` returns the same `updatedAt` and fields, `different` when they differ, `missing` on 404, and `unknown` on any other answer.
- Upstream failure: the receiver fails or times out after 2 s, so the BFF answers 502 with a problem body.
- The BFF serves the site files from the `@svix-prototype/partner-site` package at `/`.
- Tests:
  - System tests run the BFF against a fake receiver and a fake `core-api`.
  - `tests/e2e/partner-site.spec.ts` runs two receivers and two BFFs on the live stack, with Svix endpoints made through the SDK.

## Component Paths
- src/partner-bff/
- src/partner-site/
- tests/
- .github/workflows/ravintio.yml
- package.json
- package-lock.json
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-005 in the brief.
- Out: endpoint registration.
- Deferred: browser telemetry, server push, and a sign-in for the site.

## Assumptions
- The partner site needs no sign-in in the prototype. Impact if wrong: a later feature adds one.

## Risks
- Webhook text runs as markup in the site. Likelihood low, impact high. Mitigation: `textContent` only, a strict CSP, and a test with markup in a product name.
- Out-of-order delivery leaves an old product in the mirror. Likelihood medium, impact medium. Mitigation: order by `occurredAt`, and a test delivers events out of order.
- Many sync calls slow the products call. Likelihood medium, impact low. Mitigation: run the calls in parallel with a 2 s timeout.

## Dependencies
- Upstream: 0000003 event path, 0000004 receiver.
- Downstream: 0000008 end to end.
- Approved dependencies: none new. Fastify and the telemetry package already exist.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 09:23 PM UTC
