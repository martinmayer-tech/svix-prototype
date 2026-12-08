---
title: "Roadmap"
north-star: "plan/north-star.md"
---
# Roadmap

> The agent writes this file from `plan/north-star.md` and keeps it current. The human may read it, reorder rows, or drop rows at any time. The agent reads it again before each feature pick.

## Features

Status takes `planned`, `active`, `shipped`, or `dropped`. The agent picks the first `planned` row in order.

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000001-core-api-skeleton | Core API skeleton | A TypeScript CRUD API for one resource, with an OpenAPI spec, an in-memory store, and system API tests | shipped | [#29](https://github.com/martinmayer-tech/svix-prototype/pull/29) |
| 2 | 0000002-observability | Observability | A lightweight local OpenTelemetry backend, and the core API sends it traces, metrics, and logs | shipped | [#30](https://github.com/martinmayer-tech/svix-prototype/pull/30) |
| 3 | 0000003-kafka-to-svix | Kafka to Svix | The API publishes events to Kafka, and a relay turns each event into a Svix message with its own payload schema | shipped | [#31](https://github.com/martinmayer-tech/svix-prototype/pull/31) |
| 4 | 0000004-partner-receiver | Partner receiver | A partner webhook API checks the Svix signature and the payload shape of each event type | shipped | [#32](https://github.com/martinmayer-tech/svix-prototype/pull/32) |
| 5 | 0000005-partner-portal | Partner portal | A portal website where partners register endpoints, choose event types, and set auth options | shipped | [#33](https://github.com/martinmayer-tech/svix-prototype/pull/33) |
| 6 | 0000006-partner-bff-site | Partner BFF and site | A BFF and website for each of two partners that show their received webhooks | shipped | [#34](https://github.com/martinmayer-tech/svix-prototype/pull/34) |
| 7 | 0000007-full-crud-api | Full CRUD API | The partner API grows to several related resources with paging, filters, validation, and one event per change | shipped | [#35](https://github.com/martinmayer-tech/svix-prototype/pull/35) |
| 8 | 0000008-e2e-and-mac-run | End to end and Mac run | Playwright drives the whole flow, and a guide lists what the Mac run must still prove | shipped | [#36](https://github.com/martinmayer-tech/svix-prototype/pull/36) |
| 9 | 0000009-svix-lab | Svix lab | A lab workspace runs live Svix experiments as tests, with a knowledge base and a quiz bank that cites them. First topics: the API surface, auth tokens, and applications | shipped | [#38](https://github.com/martinmayer-tech/svix-prototype/pull/38) |
| 10 | 0000010-svix-signatures | Svix signatures | Experiments prove the signing scheme by hand, secret rotation, custom secrets, and timestamp checks | shipped | [#39](https://github.com/martinmayer-tech/svix-prototype/pull/39) |
| 11 | 0000011-svix-delivery | Svix delivery and retries | Experiments prove the retry schedule, attempt states, resend, recover, timeouts, and endpoint failure rules | shipped | [#40](https://github.com/martinmayer-tech/svix-prototype/pull/40) |
| 12 | 0000012-svix-routing | Svix routing | Experiments prove event types and schemas, filters, channels, tags, idempotency, and payload expunge | shipped | [#41](https://github.com/martinmayer-tech/svix-prototype/pull/41) |
| 13 | 0000013-svix-endpoints | Svix endpoint options | Experiments prove headers, rate limits, metadata, disable, stats, send-example, and app portal access | active | - |
| 14 | 0000014-svix-server-config | Svix server config | A lab Svix instance proves the server settings: queue and cache types, the SSRF allowlist, operational webhooks, and telemetry | planned | - |
| 15 | 0000015-svix-bridge | Svix Bridge | Svix Bridge reads Kafka and sends to Svix, compared with the custom relay | planned | - |
| 16 | 0000016-svix-expert-quiz | Svix expert quiz | A study guide and a quiz runner over the whole question bank, with each answer tied to a passing experiment | planned | - |

## Change log

One line per change to the table after the first commit: `{ISO-8601 time}: {change} ({reason})`.

- 2026-12-07T19:09:27Z: roadmap written from the north star. Kafka carries the API events, as the human asked in chat (ADR-0001, ADR-0002).
- 2026-12-07T19:10:12Z: 0000001-core-api-skeleton set to active (first planned row).
- 2026-12-07T20:03:57Z: 0000001-core-api-skeleton set to shipped (PR 29 squashed into main).
- 2026-12-07T20:05:45Z: 0000002-observability set to active (first planned row).
- 2026-12-07T20:30:25Z: 0000002-observability set to shipped (PR 30 squashed into main).
- 2026-12-07T20:31:04Z: 0000003-kafka-to-svix set to active (first planned row).
- 2026-12-07T20:50:58Z: 0000003-kafka-to-svix set to shipped (PR 31 squashed into main).
- 2026-12-07T20:51:31Z: 0000004-partner-receiver set to active (first planned row).
- 2026-12-07T21:02:30Z: 0000004-partner-receiver set to shipped (PR 32 squashed into main).
- 2026-12-07T21:03:54Z: 0000005-partner-portal set to active (first planned row).
- 2026-12-07T21:21:20Z: 0000005-partner-portal set to shipped (PR 33 squashed into main).
- 2026-12-07T21:21:35Z: 0000006-partner-bff-site set to active (first planned row).
- 2026-12-07T21:37:25Z: 0000006-partner-bff-site set to shipped (PR 34 squashed into main).
- 2026-12-07T21:38:03Z: 0000007-full-crud-api set to active (first planned row).
- 2026-12-07T21:59:49Z: 0000007-full-crud-api set to shipped (PR 35 squashed into main).
- 2026-12-07T21:59:53Z: 0000008-e2e-and-mac-run set to active (first planned row).
- 2026-12-07T22:12:07Z: 0000008-e2e-and-mac-run set to shipped (PR 36 squashed into main).
- 2026-12-07T23:05:52Z: rows 9 to 16 added for the Svix learning north star (ADR-0011).
- 2026-12-07T23:06:25Z: 0000009-svix-lab set to active (first planned row).
- 2026-12-07T23:21:50Z: 0000009-svix-lab set to shipped (PR 38 squashed into main).
- 2026-12-07T23:21:50Z: 0000010-svix-signatures set to active (first planned row).
- 2026-12-07T23:37:20Z: 0000010-svix-signatures set to shipped (PR 39 squashed into main).
- 2026-12-07T23:37:21Z: 0000011-svix-delivery set to active (first planned row).
- 2026-12-07T23:55:37Z: 0000011-svix-delivery set to shipped (PR 40 squashed into main).
- 2026-12-07T23:55:40Z: 0000012-svix-routing set to active (first planned row).
- 2026-12-08T00:22:59Z: 0000012-svix-routing set to shipped (PR 41 squashed into main).
- 2026-12-08T00:23:06Z: 0000013-svix-endpoints set to active (first planned row).
