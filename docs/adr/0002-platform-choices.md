---
title: "ADR 0002: Platform choices for the Svix prototype"
summary: "Self-hosted Svix, Kafka as the event bus, TypeScript services, and Docker for the local stack."
status: "accepted"
component: "platform"
version: "0.1.0"
---
# ADR-0002 - Platform choices for the Svix prototype

**Skill:** north-star
**Feature:** roadmap
**Component:** platform
**Decided by:** agent, with Kafka decided by the human
**Date:** 2026-12-07

## Context

The north star asks to prove Svix for partner webhooks, with no databases beyond the observability system and data faked or in memory. In chat, the human asked for Kafka to carry the API events that become webhooks. The cloud container runs Docker, but its network blocks `api.svix.com`.

## Decision

- **Svix:** the open-source `svix/svix-server` image, run locally. A trial run passed its health check in this container. The same image runs on the Mac.
- **Svix store:** the Svix server needs its own Postgres. The agent reads the north star limit as covering the prototype's own data. Postgres here belongs to Svix, and the prototype stores nothing in it directly. Svix runs its queue and cache in memory.
- **Event bus:** Kafka in KRaft mode, one broker, no ZooKeeper (decided by the human).
- **Services:** TypeScript on Node.js 22, with an in-memory store in each service.
- **Local stack:** Docker Compose, so the cloud run and the Mac run start the same way.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Svix Cloud | No Postgres to run | Needs an API key and a host the network blocks. The data leaves the machine | Self-hosting runs in both places with no secret |
| A fake Svix | No extra containers | It proves nothing about Svix | The goal is to prove Svix |
| Direct API calls to Svix, no Kafka | Fewer parts | The human asked for Kafka | Human decision |

## Consequences

**Positive:**
- The whole stack runs offline from one Compose file.

**Negative:**
- Svix brings a Postgres container. If the human reads the limit as covering Svix too, Svix Cloud is the fallback.
