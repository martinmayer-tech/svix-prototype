---
title: "ADR 0009: Exception stops and the north-star conflict"
summary: "The loop stops only for real risks or a north-star conflict."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0009 - Exception stops and the north-star conflict

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

The human asked to stop only for real risks. Zero has a set of exception stops. No stop covers a goal clash.

## Decision

The loop stops only for real risks or a north-star conflict.

- Keep these stops:
  - a check failing after 5 attempts
  - a destructive schema operation
  - a high or critical security finding
  - a failed push or merge
  - a possible credential
- Add the north-star conflict. It applies when a feature would break a north-star limit.
- It also applies when the north star can't settle a choice that is hard to reverse.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Stop at each feature end | The human keeps control | The loop waits on the human | Defeats the north star |
| No stops | No waits | Risky actions go unchecked | Unsafe |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | The loop stops only for real risks or a north-star conflict. |

## Consequences

**Positive:**
- The human decides only what matters.

**Negative:**
- The agent must judge what is hard to reverse.

**Risks:**
- The agent judges too loosely. ADRs show the reasoning for review.

## Related ADRs

- ADR-0006 - related-to

## Supersedes

- None

## Superseded By

- None
