---
title: "ADR 0014: Prove delivery outcomes and the first retries with a planned endpoint"
summary: "A capture server answers by plan, so experiments prove success rules, retries, the timeout, and recovery within one test run."
status: "accepted"
component: "svix-lab"
version: "0.12.0"
---
# ADR-0014 - Prove delivery outcomes and the first retries with a planned endpoint

**Skill:** plan
**Feature:** 0000011-svix-delivery
**Component:** svix-lab
**Decided by:** agent
**Date:** 2026-12-07

## Context

Svix retries over hours by default. A test run can watch only the first two steps of that schedule.

## Decision

- The capture server takes a plan of status codes, delays, and redirect targets.
- Experiments check the first retry within 3 to 10 s, and read `nextAttempt` for the second step, instead of waiting for it.
- One experiment waits out the 30 s timeout. The others answer at once.
- A custom retry schedule waits for the lab server in row 14.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Wait for each retry step | Proves the whole schedule | Takes hours | A test run must end in minutes |
| Skip the timeout test | Faster CI | Leaves the timeout unproved | 30 s is a fact worth the time |

## Affected Components

| Component | Impact |
|-----------|--------|
| svix-lab | Knowledge |

## Consequences

**Positive:**
- Delivery facts rest on live attempts.

**Negative:**
- The lab adds about 40 s to CI.

**Risks:**
- Retry jitter can push a delay out of its window.

## Related ADRs

- ADR-0012 - related-to
- ADR-0013 - related-to

## Supersedes

- None

## Superseded By

- None
