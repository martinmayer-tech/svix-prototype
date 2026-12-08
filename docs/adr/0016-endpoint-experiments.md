---
title: "ADR 0016: Prove endpoint options and portal scope with tokens kept in memory"
summary: "Experiments prove each endpoint option on live deliveries, and test a portal token by its answers only."
status: "accepted"
component: "svix-lab"
version: "0.14.0"
---
# ADR-0016 - Prove endpoint options and portal scope with tokens kept in memory

**Skill:** plan
**Feature:** 0000013-svix-endpoints
**Component:** svix-lab
**Decided by:** agent
**Date:** 2026-12-08

## Context

A portal token is a real credential for one app. The lab must prove its scope without printing it.

## Decision

- Experiments read portal token claims by name and compare statuses, never the token text.
- Header values are fake, such as `Bearer fake-value`.
- The throttle experiment records what the OSS server does, which is no spacing for a short burst.
- Automatic disable after days of failure stays out, because a test run cannot wait for it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Skip the portal token | No credential risk | Leaves partner access unproved | Partners use the token |
| Assert throttle spacing | Matches the field name | Fails on the OSS server | The lab records real behaviour |

## Affected Components

| Component | Impact |
|-----------|--------|
| svix-lab | Knowledge |

## Consequences

**Positive:**
- Endpoint and portal facts rest on live answers.

**Negative:**
- The throttle fact holds for the OSS server only.

**Risks:**
- A later Svix version may start to enforce the throttle.

## Related ADRs

- ADR-0012 - related-to
- ADR-0015 - related-to

## Supersedes

- None

## Superseded By

- None
