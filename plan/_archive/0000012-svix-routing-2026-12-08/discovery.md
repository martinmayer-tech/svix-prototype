---
title: "Discovery - 0000012-svix-routing"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000012-svix-routing

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds eleven runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main fab53b2 plus the PR 40 records.` |
| Skills inbox | `empty` |
| Track | `standard` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.12.0` from `product.yml`.
- Backlog: empty.
- Baseline: 80 tests, 0 failures in a clean clone.

## Probe findings on the live Svix server

- An event type needs a `name` that matches `[a-zA-Z0-9-_.]` and a `description`. A duplicate gets 409 `event_type_exists`.
- `PATCH` sets `deprecated`. `PUT` on a missing name creates the type with 201.
- Svix stores the JSON schema but does not check payloads against it. A message of an unknown type also gets 202.
- An endpoint `eventTypes` filter limits delivery to those types. An unknown or archived type gets 422, and so does an empty list. The response echoes the list as `filterTypes` too.
- An endpoint with `channels` gets only messages that share a channel. An endpoint without channels gets every message. A message allows 5 channels and an endpoint 10.
- `GET /msg/{id}/endpoint` lists only the endpoints the message routes to.
- The `idempotency-key` header on a message replays the first message. A repeated `eventId` in one app gets 409. `GET /msg/{eventId}` finds the message.
- Message lists filter by `event_types`, `channel`, `before`, and `after`. `with_content=false` returns `{}` as the payload but keeps the stored one.
- The payload must be a JSON object. `payloadRetentionPeriod` takes 5 to 90 days.
- `DELETE /msg/{id}/content` answers 204, and the payload then reads `{"expired":true}`. Deleting attempt content sets `response` to `EXPUNGED`.
- `DELETE /event-type/{name}` archives the type. A list hides it unless `include_archived=true`. Messages of that type still get 202. Creating it again unarchives it. `expunge=true` deletes it for good.
- A message with an `application` body creates that app when the uid in the path does not exist.
- The OSS server 1.105.0 has no message tags. The spec lists no `tags` field.
