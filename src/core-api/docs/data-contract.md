---
title: "Data Contract: Core API"
summary: "Defines the precise schema and relationships of data owned by core-api."
status: "active"
version: "0.4.0"
---
# Data Contract - Core API

**Component:** core-api
**Feature:** 0000001-core-api-skeleton
**Owner:** core-api
**Schema Version:** 0.4.0

> The service holds its data in process memory. A restart empties it.

## Collections

### products

| Field | Type | Nullable | Default | Constraints |
|-------|------|----------|---------|------------|
| id | string | no | generated | `prd_` plus 12 lower-case letters or digits, primary key |
| sku | string | no | none | 1 to 64 characters, unique |
| name | string | no | none | 1 to 200 characters |
| description | string | yes | none | up to 2000 characters |
| priceMinor | integer | no | none | 0 or more, in the currency's minor unit |
| currency | string | no | none | ISO 4217 code, three capital letters |
| status | string | no | none | `draft`, `active`, or `archived` |
| createdAt | string | no | now | ISO 8601 UTC |
| updatedAt | string | no | now | ISO 8601 UTC, set on each change |

## Invariants

- No two products share a `sku`.
- Lists return products in creation order.

## Events

`core-api` owns the product events on Kafka topic `core-api.product-events`. The [event catalogue](events.md) lists each payload shape.
