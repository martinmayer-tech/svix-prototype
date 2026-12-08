---
title: "ADR 0015: Prove routing with throwaway event types and a control endpoint"
summary: "Each routing experiment makes its own event types, proves a missing delivery against an unfiltered control endpoint, and expunges the types after."
status: "proposed"
component: "svix-lab"
version: "0.13.0"
---
# ADR-0015 - Prove routing with throwaway event types and a control endpoint

**Skill:** plan
**Feature:** 0000012-svix-routing
**Component:** svix-lab
**Decided by:** agent
**Date:** 2026-12-08

## Context

Event types live in the org, not in an app, so deleting a test app leaves them behind. A missing delivery cannot prove itself by waiting alone.

## Decision

- A `tempType` helper makes an event type with a random name and expunges it after the test.
- A routing experiment adds an endpoint with no filter. It waits until that endpoint has every message, then 1 s more, before it counts the filtered endpoint.
- Message tags stay out, because the OSS server 1.105.0 has no `tags` field.
- Bulk expunge stays out until an experiment can explain its answer.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Reuse `lab.ping` for every test | No cleanup | Tests share state and cannot prove filters | Filters need distinct types |
| Wait a fixed time for missing deliveries | Simple | Slow, and flaky under load | A control endpoint is faster and firmer |

## Affected Components

| Component | Impact |
|-----------|--------|
| svix-lab | Knowledge |

## Consequences

**Positive:**
- Routing facts rest on live deliveries, and the org stays clean.

**Negative:**
- Each test makes and removes types.

**Risks:**
- A failed cleanup leaves a type behind.

## Related ADRs

- ADR-0012 - related-to
- ADR-0014 - related-to

## Supersedes

- None

## Superseded By

- None
