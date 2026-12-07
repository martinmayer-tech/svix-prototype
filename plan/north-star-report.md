---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-07T22:12:11Z
**North star:** `plan/north-star.md`

## Summary

Partners register webhook endpoints with an auth option in a portal, and Svix delivers a signed, typed payload for each API change. The change flows from `core-api` through Kafka and a relay. Each partner has a receiver, a BFF, and a site, and every service sends traces to OpenObserve. One browser test proves the whole journey, and `docs/mac-run-guide.md` lists the checks left for the Mac.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 1 | 0000001-core-api-skeleton | Core API skeleton | [#29](https://github.com/martinmayer-tech/svix-prototype/pull/29) | 0.2.0 |
| 2 | 0000002-observability | Observability | [#30](https://github.com/martinmayer-tech/svix-prototype/pull/30) | 0.3.0 |
| 3 | 0000003-kafka-to-svix | Kafka to Svix | [#31](https://github.com/martinmayer-tech/svix-prototype/pull/31) | 0.4.0 |
| 4 | 0000004-partner-receiver | Partner receiver | [#32](https://github.com/martinmayer-tech/svix-prototype/pull/32) | 0.5.0 |
| 5 | 0000005-partner-portal | Partner portal | [#33](https://github.com/martinmayer-tech/svix-prototype/pull/33) | 0.6.0 |
| 6 | 0000006-partner-bff-site | Partner BFF and site | [#34](https://github.com/martinmayer-tech/svix-prototype/pull/34) | 0.7.0 |
| 7 | 0000007-full-crud-api | Full CRUD API | [#35](https://github.com/martinmayer-tech/svix-prototype/pull/35) | 0.8.0 |
| 8 | 0000008-e2e-and-mac-run | End to end and Mac run | [#36](https://github.com/martinmayer-tech/svix-prototype/pull/36) | 0.9.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| ADR-0001 | Eight-feature roadmap for the Svix partner webhooks prototype | agent |
| ADR-0002 | Platform choices for the Svix prototype | agent, with Kafka decided by the human |
| ADR-0003 | Core API on Fastify with schema-first OpenAPI | agent |
| ADR-0004 | OpenObserve as the local OpenTelemetry backend | agent |
| ADR-0005 | Kafka to Svix event path | agent |
| ADR-0006 | Partner receiver checks and auth options | agent |
| ADR-0007 | Server-rendered partner portal over the Svix API | agent |
| ADR-0008 | Partner BFF with a product mirror and a static site | agent |
| ADR-0009 | Related resources, order steps, and one event per change | agent |
| ADR-0010 | One journey test, and a guide for the Mac run | agent |

## Stops

None.

## Open items

- The eight Mac checks in `docs/mac-run-guide.md` wait for the human's local run.
- The backlog holds 0 entries.
