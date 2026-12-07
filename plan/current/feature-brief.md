# Feature Brief - Partner BFF and site

## Business Goal

Each partner builds on the webhooks it receives. This slice gives each partner a website and a backend for frontend (BFF). The site shows the webhooks the partner received and the product catalogue that those webhooks build.

## Features

- F-001: a new `partner-bff` service. It reads the partner's receiver and shapes the data for the site.
- F-002: the BFF builds a product mirror from the webhooks, in event time order, and drops deleted products.
- F-003: the BFF compares each mirrored product with `core-api` and marks it in sync, different, or missing.
- F-004: a new `partner-site` with the partner's name, a summary, the product mirror, and the webhook feed. It refreshes every two seconds.
- F-005: a Playwright test runs two partners with different filters against the live stack and checks each site.

## Waves

One wave.

## Target Architecture

### Components

- `partner-bff`: a Fastify service on port 3400. It serves the site files and a JSON API under `/api`.
- `partner-site`: static HTML, CSS, and one script module. It calls only its own BFF.

### Data Ownership

- The receiver owns the received webhooks. The BFF reads them and stores nothing.
- `core-api` owns products. The BFF reads one product at a time to compare.

### Integration Points

- The receiver API: `GET /v1/webhooks`.
- The core API: `GET /v1/products/{id}`.

## Stack

Fastify, the `telemetry` package, and plain browser JavaScript with no framework. `@playwright/test` and `@axe-core/playwright` test the site.

## Scope Boundaries

### In Scope

- The BFF API, the site, one process pair for each partner, and the Playwright test.

### Out of Scope

- Endpoint registration, which the portal owns.

### Deferred

- Browser telemetry, server push, and a sign-in for the partner site.

## Non-Functional Requirements

- Each BFF call answers in under 300 ms on a warm stack with 100 stored webhooks.
- The site passes an automated accessibility scan with no serious issue.

## Constraints and Assumptions

### Constraints

- The site builds every element with DOM calls and `textContent`, so webhook text never runs as markup.
- A strict Content Security Policy allows scripts from the BFF only.

### Assumptions

- The partner site runs on the partner's own network, so it needs no sign-in in the prototype. If wrong, a later feature adds one.

## Scenario Paths

1. Happy path: a client creates and updates a product. Partner A's site shows the new price, in sync, and two webhooks.
2. Filter: partner B takes created events only. Its site shows the old price, marked different.
3. Delete: partner A drops the product. Partner B keeps it, marked missing.
4. Error path: the receiver is down. The BFF answers 502, and the site shows an alert.

## Acceptance Criteria

- AC-1: the BFF feed lists each received webhook with its event type, times, and product summary, newest first.
- AC-2: the BFF mirror applies events in event time order and drops deleted products.
- AC-3: the BFF marks each mirrored product in sync, different, or missing against `core-api`.
- AC-4: the BFF answers 502 with a problem body when the receiver is down, and the site shows an alert.
- AC-5: a Playwright test shows two partner sites with different filters on the live stack, with no serious accessibility issue.
