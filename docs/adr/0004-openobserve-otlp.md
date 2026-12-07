---
title: "ADR 0004: OpenObserve as the local OpenTelemetry backend"
summary: "Every service sends traces, metrics, and logs over OTLP HTTP to a local OpenObserve, with a random login in a git-ignored file."
status: "proposed"
component: "telemetry"
version: "0.3.0"
---
# ADR-0004 - OpenObserve as the local OpenTelemetry backend

**Skill:** plan
**Feature:** 0000002-observability
**Component:** telemetry
**Decided by:** agent
**Date:** 2026-12-07

## Context

The north star asks for one OpenTelemetry-compatible observability system with a lightweight local install. Discovery ran OpenObserve, Jaeger, and the OTel Collector images here.

## Decision

- OpenObserve, one container, stores traces, metrics, and logs, and serves a UI on port 5080.
- Services export straight to it over OTLP HTTP with JSON. No collector sits in between.
- `stack-env.mjs` writes a random root login to `.env.local`. Git ignores it, and no script prints it.
- A shared `@svix-prototype/telemetry` package starts the SDK, loaded with `node --import`.
- Tests use a fake OTLP receiver, so CI needs no Docker.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Jaeger | Smaller, no login | Traces only, so metrics and logs need more tools | One backend for all signals |
| Grafana otel-lgtm | Full Grafana stack | 3.8 GB image | Not lightweight |
| OTel Collector in front | Swap backends without code changes | 529 MB more and one more hop | Not needed for one backend |

## Affected Components

| Component | Impact |
|-----------|--------|
| telemetry | New library, loaded by every service |

## Consequences

**Positive:**
- All three signals land in one place with one container.

**Negative:**
- OpenObserve needs a login, so each machine runs `stack-env.mjs` once.

**Risks:**
- A leaked local password. It protects fake data on localhost only.

## Related ADRs

- ADR-0002 - related-to

## Supersedes

- None

## Superseded By

- None
