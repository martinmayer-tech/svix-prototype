# Feature Brief - End to end and Mac run

## Business Goal

Prove the whole partner journey in one test, and hand the human a guide for the checks that need a Mac.

## Features

- F-001: one Playwright test drives the journey. A partner signs in to the portal and registers a Basic auth endpoint. The API changes records. The partner site shows each webhook.
- F-002: the same test checks that the portal shows the deliveries.
- F-003: the same test checks that OpenObserve holds traces from each service in the journey.
- F-004: a Mac-run guide lists each check that the cloud run could not make, with its steps and expected result.

## Waves

One wave.

## Target Architecture

### Components

- No component changes. The test and the guide sit outside `src/`.

### Data Ownership

- No change.

### Integration Points

- The test calls the portal, `core-api`, the receiver, the BFF, and the OpenObserve search API.

## Stack

Playwright 1.63 and axe, as in ADR-0008. No new package.

## Scope Boundaries

### In Scope

- The journey test, the trace check, the Mac-run guide, and README links.

### Out of Scope

- New product behaviour.

### Deferred

- A one-command demo launcher for the Mac.

## Non-Functional Requirements

- The journey test ends in under 90 s on the cloud stack.
- No page in the journey has a serious or critical axe finding.

## Constraints and Assumptions

### Constraints

- The test reads the OpenObserve login from `.env.local` and never prints it.

### Assumptions

- OpenObserve makes a trace searchable within 30 s. If wrong, the test waits longer.

## Scenario Paths

1. Happy path: a partner registers a Basic endpoint for product, customer, and order events. A client creates a product, a customer, and an order, then pays and ships the order. The site shows six webhooks.
2. Filter: the partner leaves out category events, so a new category never reaches the site.
3. Portal: the endpoint page shows succeeded attempts.
4. Traces: OpenObserve holds spans from `core-api`, `event-relay`, `partner-receiver`, `partner-bff`, `partner-portal`, and `svix-server`.

## Acceptance Criteria

- AC-1: one Playwright test signs in to the portal and registers a Basic endpoint. It starts the partner's receiver and BFF with the secret, then opens the site.
- AC-2: product, customer, and order changes in `core-api` show on the partner site. A category change does not.
- AC-3: the portal endpoint page shows succeeded attempts for the journey.
- AC-4: OpenObserve holds traces from each of the six services, Svix included, found through its search API.
- AC-5: `docs/mac-run-guide.md` lists each check the cloud run could not make, with steps and the expected result, and the README links it.
