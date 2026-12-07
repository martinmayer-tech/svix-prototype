# Feature Brief - Partner portal

## Business Goal

Partners register their own webhook endpoints. This slice builds a portal website where a partner signs in, adds an endpoint, picks event types, and sets an auth option.

## Features

- F-001: a new `partner-portal` website with sign-in for each partner.
- F-002: a partner lists, adds, views, and deletes their endpoints. Each endpoint has a URL, event types, and an auth option: none, bearer, API key, or basic.
- F-003: the endpoint page shows the signing secret and recent delivery attempts.
- F-004: an event type page shows each type's description and payload schema.
- F-005: a Playwright test signs in, registers a receiver, and sees a delivery succeed.

## Waves

One wave.

## Target Architecture

### Components

- `partner-portal`: a server-rendered website on Fastify.

### Data Ownership

- Svix owns applications and endpoints. The portal stores nothing but the session cookie.
- Partner accounts come from settings in `.env.local`.

### Integration Points

- The Svix API through the `svix` SDK.

## Stack

Fastify with server-rendered HTML, `@fastify/cookie`, `@fastify/formbody`, the `svix` SDK, `@playwright/test`.

## Scope Boundaries

### In Scope

- Sign-in, endpoint management, event types, and the Playwright test.

### Out of Scope

- The partner BFF and site come with 0000006.

### Deferred

- Self-service partner sign-up, secret rotation, and replay of failed messages.

## Non-Functional Requirements

- Each page loads in under 500 ms on a warm stack.
- The pages pass an automated accessibility scan with no serious issue.

## Constraints and Assumptions

### Constraints

- No inline script, so a strict Content Security Policy holds.
- No secret in git or a log.

### Assumptions

- Two seeded partners are enough for the prototype. If wrong, a later feature adds sign-up.

## Scenario Paths

1. Happy path: a partner signs in, adds an endpoint with bearer auth, and sees a delivery succeed.
2. Validation: a bad URL or a missing credential shows the form again with an error.
3. Isolation: a partner cannot see or delete another partner's endpoint.
4. Error path: a POST without the CSRF token gets 403.

## Acceptance Criteria

- AC-1: only a signed-in partner reaches the portal pages, and a POST needs the CSRF token.
- AC-2: a partner adds an endpoint, and Svix holds its URL, event types, auth header, and auth option.
- AC-3: the endpoint page shows the signing secret and the delivery attempts.
- AC-4: a partner sees only their own endpoints.
- AC-5: a Playwright test registers a live receiver through the portal and sees a successful delivery.
