---
title: "Event catalogue: Core API"
summary: "The product events that core-api publishes, and the webhook payload of each."
status: "active"
version: "0.5.0"
---
# Event catalogue - Core API

`core-api` publishes one event for each product change. `event-relay` sends each event to Svix, and Svix delivers it as a webhook. The webhook body is the event below, unchanged.

- Kafka topic: `core-api.product-events`, keyed by product id, so each product's events stay in order.
- Schemas: `src/core-api/src/events/schemas.ts`. Svix holds each one as version `1` of its event type.
- Svix message `eventId`: the event `id`. Svix keeps one message per id.
- OpenAPI: `/openapi.json` lists each event type under `webhooks`, with its schema.

## Envelope

| Field | Type | Meaning |
|-------|------|---------|
| `id` | string | `evt_` plus 12 lower-case letters or digits |
| `type` | string | The event type |
| `occurredAt` | string | ISO 8601 UTC time of the change |
| `data` | object | The payload of the event type |

## product.created

`data.product` holds the new product, with every field of the [data contract](data-contract.md).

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
