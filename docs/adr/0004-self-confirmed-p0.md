---
title: "ADR 0004: The agent confirms its own design"
summary: "The agent drafts the brief, runs a self-check, and confirms the design against the north star."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0004 - The agent confirms its own design

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

Hard Limit 1 needs a confirmed design before code. Zero needs the human to confirm it. With no human gate, someone else must confirm.

## Decision

The agent drafts the brief, runs a self-check, and confirms the design against the north star.

- The confirmation line reads `Agent confirmed against plan/north-star.md // Date and Time confirmed: {time}`.
- `check-design` and `gate-write` accept the agent line and the human line.
- P0 coaching becomes a self-check. The agent answers each gap from the north star, prior ADRs, and good practice.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Drop the confirmation | Less text | Loses the design-before-code guard | Weakens Hard Limit 1 |
| Have a second agent confirm | An independent read | Costs an agent per feature with little gain | Overkill for prototypes |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | The agent drafts the brief, runs a self-check, and confirms the design against the north star. |

## Consequences

**Positive:**
- Hard Limit 1 keeps its guard.
- The design states what the agent checked.

**Negative:**
- The confirmer and the author are the same agent.

**Risks:**
- A weak self-check passes a poor design. P3 and the ADR trail catch it later.

## Related ADRs

- ADR-0002 - depends-on

## Supersedes

- None

## Superseded By

- None
