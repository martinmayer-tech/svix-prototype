---
title: "Data Contract: Core API"
summary: "Defines the precise schema and relationships of data owned by core-api."
status: "active"
version: "0.8.0"
---
# Data Contract - Core API

**Component:** core-api
**Feature:** 0000007-full-crud-api
**Owner:** core-api
**Schema Version:** 0.8.0

> The service holds its data in process memory. A restart empties it.

## Relationships

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : groups
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_LINE : holds
    PRODUCT ||--o{ ORDER_LINE : "copied into"
```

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
| categoryId | string | yes | none | names a category. `null` in a `PATCH` removes it. |
| createdAt | string | no | now | ISO 8601 UTC |
| updatedAt | string | no | now | ISO 8601 UTC, set on each change |

### categories

| Field | Type | Nullable | Default | Constraints |
|-------|------|----------|---------|------------|
| id | string | no | generated | `cat_` plus 12 lower-case letters or digits, primary key |
| name | string | no | none | 1 to 100 characters |
| slug | string | no | none | lower-case words joined by hyphens, up to 64 characters, unique |
| description | string | yes | none | up to 1000 characters |
| createdAt | string | no | now | ISO 8601 UTC |
| updatedAt | string | no | now | ISO 8601 UTC, set on each change |

### customers

| Field | Type | Nullable | Default | Constraints |
|-------|------|----------|---------|------------|
| id | string | no | generated | `cus_` plus 12 lower-case letters or digits, primary key |
| email | string | no | none | an email address, stored in lower case, unique |
| name | string | no | none | 1 to 200 characters |
| country | string | no | none | ISO 3166-1 alpha-2 code, two capital letters |
| createdAt | string | no | now | ISO 8601 UTC |
| updatedAt | string | no | now | ISO 8601 UTC, set on each change |

### orders

| Field | Type | Nullable | Default | Constraints |
|-------|------|----------|---------|------------|
| id | string | no | generated | `ord_` plus 12 lower-case letters or digits, primary key |
| customerId | string | no | none | names a customer |
| currency | string | no | from the lines | the one currency of every line |
| lines | array | no | none | 1 to 50 order lines, each product once |
| totalMinor | integer | no | computed | the sum of `lineTotalMinor` |
| status | string | no | `pending` | `pending`, `paid`, `shipped`, or `cancelled` |
| createdAt | string | no | now | ISO 8601 UTC |
| updatedAt | string | no | now | ISO 8601 UTC, set on each status step |

### order lines

| Field | Type | Nullable | Default | Constraints |
|-------|------|----------|---------|------------|
| productId | string | no | none | names a product when the order is placed |
| sku | string | no | copied | the product sku at order time |
| name | string | no | copied | the product name at order time |
| quantity | integer | no | none | 1 to 1000 |
| unitPriceMinor | integer | no | copied | the product price at order time |
| lineTotalMinor | integer | no | computed | `unitPriceMinor` times `quantity` |

## Invariants

- No two products share a `sku`. No two categories share a `slug`. No two customers share an `email`.
- A product's `categoryId` names a category that exists.
- A category with products stays. A customer with orders stays.
- An order names a customer and products that exist when the customer places it. A later product change or delete leaves the order as it was.
- Order status moves `pending` to `paid` or `cancelled`, and `paid` to `shipped` or `cancelled`. `shipped` and `cancelled` are final.
- Orders have no delete.
- Lists return records in creation order.

## Changes

- `src/core-api/docs/migrations/proposed-product-category.md` records the additive change that brought `categoryId` and the three new collections.

## Events

`core-api` owns the events of every collection on Kafka topic `core-api.product-events`. The [event catalogue](events.md) lists each payload shape.
