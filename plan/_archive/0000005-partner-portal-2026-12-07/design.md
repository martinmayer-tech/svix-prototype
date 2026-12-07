# Design - 0000005-partner-portal

## Feature
- Problem: partners cannot register endpoints themselves. Self-hosted Svix ships no portal.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds four runs.
- Feature ID: 0000005-partner-portal
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As a partner, I register my endpoints, pick the events I want, and set how my API checks each call.
- Expected behaviour: see AC-1 to AC-5 in the feature brief.
- Acceptance check: AC-1 to AC-5.
- Version: 0.5.0 to 0.6.0, a minor bump.

## Architecture Layer
- Latency: each page under 500 ms on a warm stack.
- Security:
  - Sign-in compares the password digest in constant time.
  - The portal signs the session cookie. The cookie is `HttpOnly` and `SameSite=Strict`, and lasts 8 hours.
  - Each form carries a CSRF token, an HMAC of the session. A POST without it gets 403.
  - A Content Security Policy allows only same-origin styles and no scripts.
  - Every page escapes all text it shows.
  - Each Svix call names the signed-in partner's app, so a partner reaches only their own endpoints.
  - Data classification: fake data only.
- Observability: the portal uses the telemetry package and counts `portal.endpoints.created` by auth option.

## Engineering Layer
- New component `src/partner-portal`, Fastify, package `@svix-prototype/partner-portal`, port 3300.
- Partners: `PORTAL_PARTNERS` lists `id:Name` pairs. `PORTAL_PASSWORD_<ID>` holds each password. `stack-env.mjs` adds two partners and a `PORTAL_SESSION_SECRET`.
- Each partner's Svix app has `uid` equal to the partner id. Sign-in calls `application.getOrCreate`.
- Pages:
  - `GET /login`, `POST /login`, `POST /logout`.
  - `GET /endpoints`: the partner's endpoints with URL, event types, and auth option.
  - `GET /endpoints/new` and `POST /endpoints`: URL, description, event types, auth option, and credential.
  - `GET /endpoints/:id`: details, the signing secret, and the last 20 attempts.
  - `POST /endpoints/:id/delete`.
  - `GET /event-types`: each type with its description and schema.
  - `GET /health` and `GET /static/portal.css`.
- Endpoint create: `endpoint.create` with `metadata.authMode`, then `endpoint.setHeaders` with the auth header.
- HTML: a tagged template that escapes every value. No client script.
- Tests:
  - System tests run the portal against a fake Svix server.
  - `tests/e2e/portal.spec.ts` with `@playwright/test` runs the live flow. It reads the signing secret from the page and starts a receiver with it.
  - CI job `stack-tests` runs the Playwright test in the `mcr.microsoft.com/playwright:v1.63.0-noble` image.

## Component Paths
- src/partner-portal/
- scripts/
- tests/
- playwright.config.ts
- .github/workflows/ravintio.yml
- .gitignore
- tsconfig.json
- package.json
- package-lock.json
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-005 in the brief.
- Out: the partner BFF and site.
- Deferred: sign-up, secret rotation, and message replay.

## Assumptions
- Two seeded partners are enough. Impact if wrong: a later feature adds sign-up.

## Risks
- A CSRF or XSS flaw lets one page act for a partner. Likelihood low, impact high. Mitigation: CSRF tokens, escaping, CSP, and tests for each.
- A partner reaches another partner's endpoint by id. Likelihood low, impact high. Mitigation: every Svix call uses the session's app uid, and a test tries it.
- Playwright differs between here and CI. Likelihood medium, impact low. Mitigation: pin 1.63.0 and use the matching image.

## Dependencies
- Upstream: 0000003 Svix stack, 0000004 receiver.
- Downstream: 0000006 BFF and site, 0000008 end to end.
- Approved dependencies: `@fastify/cookie`, `@fastify/formbody`, `@playwright/test` 1.63.0, and `@axe-core/playwright`.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 09:04 PM UTC
