# Feature Brief - Full CRUD API

## Business Goal

Partners need a realistic API to build against. This slice grows `core-api` from one resource to four related ones. Each change emits its own webhook event with its own payload shape.

## Features

- F-001: categories, with a unique slug. A product may link to one category.
- F-002: customers, with a unique email and a country code.
- F-003: orders for a customer, with lines that copy each product's price, a computed total, and status steps.
- F-004: every list pages with a cursor and takes filters.
- F-005: one event per change, with a schema for each of eight new event types.
- F-006: a stack test sees an order event reach a partner receiver.

## Waves

One wave.

## Target Architecture

### Components

- `core-api` gains categories, customers, and orders.
- `partner-bff` shows any event type in its feed and summary.

### Data Ownership

- `core-api` owns all four resources in memory.

### Integration Points

- Kafka topic `core-api.product-events`, now for every resource.

## Stack

Fastify with schema-first OpenAPI, as in ADR-0003. No new package.

## Scope Boundaries

### In Scope

- Three new resources, links between them, filters, paging, validation, and events.

### Out of Scope

- Payments, stock levels, and partner auth on the API.

### Deferred

- Search across resources and bulk calls.

## Non-Functional Requirements

- A list call with 1000 orders answers in under 100 ms in process.
- Every error returns RFC 9457 problem details.

## Constraints and Assumptions

### Constraints

- Data stays in memory, per the north star.
- Additive contract changes only. No field changes type or goes away.

### Assumptions

- One currency per order is enough. If wrong, a later feature adds conversion.

## Scenario Paths

1. Happy path: a client creates a category, a product in it, a customer, and an order. It pays and ships the order.
2. Validation: an order line names an unknown product, so the API answers 400 or 409 with a problem body.
3. Integrity: a client deletes a category that a product uses, so the API answers 409.
4. Steps: a client ships a pending order, so the API answers 409.

## Acceptance Criteria

- AC-1: each new resource supports create, read, list, update, and delete where the rules allow, with the documented checks.
- AC-2: links hold. A product names a real category. An order names a real customer and real products. A used category or customer stays.
- AC-3: order status moves only along the allowed steps, and the total equals the sum of the lines.
- AC-4: each list pages with a cursor and filters by its documented fields.
- AC-5: each change emits exactly one event that matches its schema, and the spec lists every event under `webhooks`.
- AC-6: an order event reaches a partner receiver on the live stack, and the partner site shows it in the feed.
