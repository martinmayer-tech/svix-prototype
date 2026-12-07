---
title: "ADR 0002: One workflow with the north star as entry point"
summary: "North Star is the only way of working. The north star file is the entry point and the only human input."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0002 - One workflow with the north star as entry point

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

RAVINTIO Zero offers gated and autonomous run modes. Both need the human at P0. The human wants agents to plan and build towards a loose goal with no gates. The human ruled out a mode switch.

## Decision

North Star is the only way of working. The north star file is the entry point and the only human input.

- `plan/north-star.md` is the entry point. If it is missing or empty, the agent asks the human for it. No other human question remains.
- The design, plan, and acceptance gates go away, with the Scope Lock confirmation.
- The run-mode and run-speed questions and `plan/.run-mode` go away.
- Run speed defaults to `standard`. The north star may set `speed: fast`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Add a third run mode | Keeps the old flows | Three flows to maintain and test | The human ruled out a mode |
| Keep the P0 gate only | The human still checks each design | Each feature waits on the human | Defeats the loose goal |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | North Star is the only way of working. The north star file is the entry point and the only human input. |

## Consequences

**Positive:**
- One flow to document, test, and run.
- Features run end to end without waiting.

**Negative:**
- The human no longer sees each design before code. ADRs and the roadmap take that role.

**Risks:**
- The agent may build the wrong thing. The north-star conflict stop and the roadmap limit the drift.

## Related ADRs

- ADR-0003 - related-to
- ADR-0004 - depends-on

## Supersedes

- None

## Superseded By

- None
