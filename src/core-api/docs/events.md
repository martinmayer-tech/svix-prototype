---
title: "Event catalogue: Core API"
summary: "The events that core-api publishes for each resource, and the webhook payload of each."
status: "active"
---
# Event catalogue - Core API

`core-api` publishes one event for each change to a product, category, customer, or order. `event-relay` sends each event to Svix, and Svix delivers it as a webhook. The webhook body is the event below, unchanged.

- Kafka topic: `core-api.product-events` for every resource, keyed by the record id, so each record's events stay in order. The name predates the other resources (ADR-0009).
- Schemas: `src/core-api/src/events/schemas.ts`. Svix holds each one as version `1` of its event type.
- Svix message `eventId`: the event `id`. Svix keeps one message per id.
- OpenAPI: `/openapi.json` lists each event type under `webhooks`, with its schema.

## Event types

| Event type | Sent when |
|------------|-----------|
| `product.created`, `product.updated`, `product.deleted` | A product changes |
| `category.created`, `category.updated`, `category.deleted` | A category changes |
| `customer.created`, `customer.updated`, `customer.deleted` | A customer changes |
| `order.created` | A customer places an order |
| `order.status_changed` | An order moves one status step |

A call that the API refuses publishes no event. A patch that changes no value publishes no event.

## Envelope

| Field | Type | Meaning |
|-------|------|---------|
| `id` | string | `evt_` plus 12 lower-case letters or digits |
| `type` | string | The event type |
| `occurredAt` | string | ISO 8601 UTC time of the change |
| `data` | object | The payload of the event type |

## product.created

`data.product` holds the new product, with every field of the [data contract](data-contract.md). `categoryId` appears only when the product has a category.

```json
{
  "id": "evt_08ikyff69v49",
  "type": "product.created",
  "occurredAt": "2026-12-07T20:38:15.846Z",
  "data": {
    "product": {
      "id": "prd_jjeljjlhb1po", "sku": "LIVE-K1", "name": "Lamp", "priceMinor": 100,
      "currency": "GBP", "status": "active",
      "createdAt": "2026-12-07T20:38:15.846Z", "updatedAt": "2026-12-07T20:38:15.846Z"
    }
  }
}
```

## product.updated

`data.product` holds the product after the change. `data.changed` lists the fields whose values changed. A patch that changes no value publishes no event.

```json
{
  "id": "evt_q1puj3igzvrq",
  "type": "product.updated",
  "occurredAt": "2026-12-07T20:42:49.000Z",
  "data": {
    "product": { "id": "prd_jjeljjlhb1po", "sku": "LIVE-K1", "name": "Lamp", "priceMinor": 1234, "currency": "GBP", "status": "active", "createdAt": "2026-12-07T20:38:15.846Z", "updatedAt": "2026-12-07T20:42:49.000Z" },
    "changed": ["priceMinor"]
  }
}
```

## product.deleted

`data` holds the id and sku of the deleted product, and nothing else.

```json
{
  "id": "evt_wy2iuejwcf8l",
  "type": "product.deleted",
  "occurredAt": "2026-12-07T20:43:29.000Z",
  "data": { "id": "prd_jjeljjlhb1po", "sku": "LIVE-K1" }
}
```

## category.created

`data.category` holds the new category.

```json
{
  "id": "evt_ve595mht374n",
  "type": "category.created",
  "occurredAt": "2026-12-07T21:51:47.706Z",
  "data": {
    "category": {
      "id": "cat_ebkhj8xs62em",
      "name": "Lighting",
      "slug": "lighting",
      "description": "Lamps and bulbs",
      "createdAt": "2026-12-07T21:51:47.705Z",
      "updatedAt": "2026-12-07T21:51:47.705Z"
    }
  }
}
```

## category.updated

`data.category` holds the category after the change. `data.changed` lists the fields whose values changed.

```json
{
  "id": "evt_ioqwyb2l13yf",
  "type": "category.updated",
  "occurredAt": "2026-12-07T21:51:47.710Z",
  "data": {
    "category": {
      "id": "cat_ebkhj8xs62em",
      "name": "Lighting",
      "slug": "lighting",
      "description": "Lamps, bulbs, and shades",
      "createdAt": "2026-12-07T21:51:47.705Z",
      "updatedAt": "2026-12-07T21:51:47.710Z"
    },
    "changed": [
      "description"
    ]
  }
}
```

## category.deleted

`data` holds the id and slug of the deleted category, and nothing else.

```json
{
  "id": "evt_khu7ka8sxvn1",
  "type": "category.deleted",
  "occurredAt": "2026-12-07T21:51:47.719Z",
  "data": {
    "id": "cat_ebkhj8xs62em",
    "slug": "lighting"
  }
}
```

## customer.created

`data.customer` holds the new customer. The email is in lower case.

```json
{
  "id": "evt_nu57r2h4xyk6",
  "type": "customer.created",
  "occurredAt": "2026-12-07T21:51:47.713Z",
  "data": {
    "customer": {
      "id": "cus_s6jsu0y9yd9n",
      "email": "ada@example.com",
      "name": "Ada Lovelace",
      "country": "GB",
      "createdAt": "2026-12-07T21:51:47.713Z",
      "updatedAt": "2026-12-07T21:51:47.713Z"
    }
  }
}
```

## customer.updated

`data.customer` holds the customer after the change. `data.changed` lists the fields whose values changed.

```json
{
  "id": "evt_epl2gadcpv0h",
  "type": "customer.updated",
  "occurredAt": "2026-12-07T21:51:47.714Z",
  "data": {
    "customer": {
      "id": "cus_s6jsu0y9yd9n",
      "email": "ada@example.com",
      "name": "Ada Lovelace",
      "country": "IE",
      "createdAt": "2026-12-07T21:51:47.713Z",
      "updatedAt": "2026-12-07T21:51:47.714Z"
    },
    "changed": [
      "country"
    ]
  }
}
```

## customer.deleted

`data` holds the id of the deleted customer only, so the webhook carries no personal data.

```json
{
  "id": "evt_8iwe36uqovja",
  "type": "customer.deleted",
  "occurredAt": "2026-12-07T21:51:47.721Z",
  "data": {
    "id": "cus_erl1bd4o2n26"
  }
}
```

## order.created

`data.order` holds the new order. Each line copies the product's sku, name, and price at the time of the order.

```json
{
  "id": "evt_qksxeerltcda",
  "type": "order.created",
  "occurredAt": "2026-12-07T21:51:47.716Z",
  "data": {
    "order": {
      "id": "ord_op7jwwldesq4",
      "customerId": "cus_s6jsu0y9yd9n",
      "currency": "GBP",
      "lines": [
        {
          "productId": "prd_p1ktez5zoira",
          "sku": "LAMP-1",
          "name": "Desk lamp",
          "quantity": 2,
          "unitPriceMinor": 2500,
          "lineTotalMinor": 5000
        }
      ],
      "totalMinor": 5000,
      "status": "pending",
      "createdAt": "2026-12-07T21:51:47.716Z",
      "updatedAt": "2026-12-07T21:51:47.716Z"
    }
  }
}
```

## order.status_changed

`data.order` holds the order after the step. `data.from` and `data.to` name the old and new status.

```json
{
  "id": "evt_26j2gxi2q11y",
  "type": "order.status_changed",
  "occurredAt": "2026-12-07T21:51:47.717Z",
  "data": {
    "order": {
      "id": "ord_op7jwwldesq4",
      "customerId": "cus_s6jsu0y9yd9n",
      "currency": "GBP",
      "lines": [
        {
          "productId": "prd_p1ktez5zoira",
          "sku": "LAMP-1",
          "name": "Desk lamp",
          "quantity": 2,
          "unitPriceMinor": 2500,
          "lineTotalMinor": 5000
        }
      ],
      "totalMinor": 5000,
      "status": "paid",
      "createdAt": "2026-12-07T21:51:47.716Z",
      "updatedAt": "2026-12-07T21:51:47.717Z"
    },
    "from": "pending",
    "to": "paid"
  }
}
```
