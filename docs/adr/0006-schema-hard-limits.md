---
title: "ADR 0006: The agent decides additive schema changes"
summary: "Hard Limits 3 and 4 change. The agent decides additive schema changes and stops only for destructive ones."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0006 - The agent decides additive schema changes

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

Zero stops for every schema change. A prototype loop would stop at each new table.

## Decision

Hard Limits 3 and 4 change. The agent decides additive schema changes and stops only for destructive ones.

- The agent still writes a migration proposal at `src/{component-id}/docs/migrations/proposed-{desc}.md`.
- The agent decides additive changes and records the choice in an ADR.
- Dropping a column, dropping a table, or renaming one stays a stop.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep every schema stop | Safest | Stops the loop often | Defeats the north star |
| Drop every schema stop | No waits | Data loss risk | Destructive changes need a human |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Hard Limits 3 and 4 change. The agent decides additive schema changes and stops only for destructive ones. |

## Consequences

**Positive:**
- The loop runs through additive data work.

**Negative:**
- The human sees schema changes only after the merge.

**Risks:**
- An additive change locks in a poor model. The ADR records it, so a later feature can revise it.

## Related ADRs

- ADR-0009 - related-to

## Supersedes

- None

## Superseded By

- None
