# Routing

Svix server 1.105.0, the open-source server.

## Event types

- An event type needs a `name` and a `description`. The name matches `[a-zA-Z0-9-_.]`. [E-040]
- A duplicate name gets 409 `event_type_exists`. [E-040]
- An event type holds `name`, `description`, `archived`, `deprecated`, `schemas`, `featureFlag`, `createdAt`, and `updatedAt`. [E-040]
- `PATCH /event-type/{name}` changes only the named fields, such as `deprecated`. [E-041]
- `PUT /event-type/{name}` on a missing name creates the type and answers 201. [E-041]
- Event types live at `/event-type`, outside any app path, so every app in the org shares them. [E-040, E-050]

## Schemas

- `schemas` holds a JSON schema per version, such as `{"1": {...}}`. Svix stores it and returns it. [E-042]
- Svix does not check a payload against the schema. A payload that breaks it still gets 202. [E-042]
- Svix also accepts a message whose event type does not exist. Endpoints without a filter get it. [E-042]
- Validate payloads in the sender, because Svix does not. [E-042]

## Archive and expunge

- `DELETE /event-type/{name}` archives the type and answers 204. `GET` still returns it with `archived: true`. [E-050]
- A list hides archived types unless it sets `include_archived=true`. [E-050]
- Messages of an archived type still get 202. A new endpoint filter cannot name an archived type, and gets 422. [E-050]
- Creating an archived type again restores it with 201 and the new fields. [E-050]
- `DELETE /event-type/{name}?expunge=true` removes the type for good. A later `GET` answers 404. [E-050]

## Endpoint filters

- An endpoint with `eventTypes` gets only messages of those types. An endpoint without it gets every message. [E-043]
- The filter must name existing types. An unknown type gets 422 `The following event types don't exist`. An empty list also gets 422. [E-043]
- The endpoint record shows the list as both `eventTypes` and `filterTypes`. The create body takes either name. [E-043]
- `GET /msg/{msg_id}/endpoint` lists only the endpoints that a message routes to. [E-045]

## Channels

- A message takes up to 5 `channels`, and an endpoint up to 10. More gets 422. [E-044]
- An endpoint with channels gets a message only when they share at least one channel. [E-044]
- A message with no channels skips every channel endpoint. An endpoint without channels gets every message. [E-044]

## Message identity

- A repeated `idempotency-key` header replays the first message, with the first payload and the same id. [E-046]
- `eventId` is unique per app. A second message with the same `eventId` gets 409 `conflict`. [E-046]
- `GET /msg/{eventId}` finds a message by its `eventId` as well as by its `msg_` id. [E-046]
- A message posted to a missing app gets 404. With an `application` body, Svix creates that app first. [E-051]

## Lists and content

- Message lists sort by id, highest first. They filter by `event_types`, `channel`, `before`, and `after`. [E-047]
- A message id is a KSUID that holds only the creation second. Two messages sent in one second can list in either order. [E-047, E-017]
- `with_content=false` returns `{}` as the payload on a list, a get, or a create. Svix still stores the payload. [E-047]
- The payload must be a JSON object. An array or a string gets 422. [E-048]
- `payloadRetentionPeriod` takes 5 to 90 days. Values outside that range get 422. [E-048]
- `DELETE /msg/{msg_id}/content` answers 204. The payload then reads `{"expired":true}`. [E-049]
- `DELETE .../attempt/{attempt_id}/content` answers 204. The attempt `response` then reads `EXPUNGED`. [E-049]
