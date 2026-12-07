# Design - 0000007-full-crud-api

## Feature
- Problem: `core-api` serves one resource, so it does not prove Svix for a realistic partner API.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds six runs.
- Feature ID: 0000007-full-crud-api
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As a partner developer, I build against related resources, and I get a webhook for each change I need.
- Expected behaviour: see AC-1 to AC-6 in the feature brief.
- Acceptance check: AC-1 to AC-6.
- Version: 0.7.0 to 0.8.0, a minor bump.

## Architecture Layer
- Latency: a list call with 1000 orders under 100 ms in process.
- Security:
  - Every body has a closed schema with `additionalProperties: false`.
  - Customer events carry the customer record. Deleted events carry ids only, so a webhook holds no more personal data than it needs.
  - Data classification: fake data only.
- Observability: counters `orders.created` and `orders.status_changed`, by status.

## Engineering Layer
- A generic in-memory `Collection` gives create, get, update, delete, and filtered cursor paging in creation order. The product store moves onto it.
- Categories at `/v1/categories`: `name`, `slug` (unique, lower case with hyphens), and `description`. Id prefix `cat_`.
- Products gain an optional `categoryId`. Create and update check that the category exists, else 409.
- Customers at `/v1/customers`: `email` (unique), `name`, and `country` (ISO 3166 alpha-2). Id prefix `cus_`.
- Orders at `/v1/orders`: `customerId` and 1 to 50 `lines` of `productId` and `quantity`. Each line copies the product's `unitPriceMinor` and `currency`. All lines share one currency. The order holds `totalMinor`. Id prefix `ord_`.
- Order status: `pending` to `paid` or `cancelled`, and `paid` to `shipped` or `cancelled`. `POST /v1/orders/{id}/status` takes the next status. Orders have no delete.
- Integrity: deleting a category that a product uses, or a customer that has orders, gets 409.
- Filters:
  - Products: `status`, `categoryId`, and `q` on the name.
  - Categories: `q` on the name.
  - Customers: `country` and `q` on the name or email.
  - Orders: `status` and `customerId`.
- Events, one per change, on the existing topic with the entity id as the key:
  - `category.created`, `category.updated`, and `category.deleted`.
  - `customer.created`, `customer.updated`, and `customer.deleted`.
  - `order.created` and `order.status_changed`.
- The OpenAPI spec lists each event under `webhooks`, and gains a tag for each resource.
- `partner-bff` feeds and counts any event type, and keeps the mirror for products.
- A migration proposal records the additive `categoryId` field: `src/core-api/docs/migrations/proposed-product-category.md`.

## Component Paths
- src/core-api/
- src/event-relay/
- src/partner-receiver/
- src/partner-bff/
- src/partner-site/
- tests/
- package-lock.json
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-006 in the brief.
- Out: payments, stock levels, and partner auth on the API.
- Deferred: search across resources and bulk calls.

## Assumptions
- One currency per order is enough. Impact if wrong: a later feature adds conversion.

## Risks
- A new event type breaks a downstream reader. Likelihood medium, impact medium. Mitigation: every reader takes types from the core-api package, and the BFF handles any type.
- A link check misses a path, so an order names a deleted product. Likelihood low, impact medium. Mitigation: lines copy the price at create, and tests cover each link.
- The topic name says products but carries every resource. Likelihood high, impact low. Mitigation: keep the name, since a rename moves live data. ADR-0009 records it.

## Dependencies
- Upstream: 0000003 event path, 0000006 BFF.
- Downstream: 0000008 end to end.
- Approved dependencies: none new.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 09:39 PM UTC
