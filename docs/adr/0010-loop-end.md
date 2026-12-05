---
title: "ADR 0010: Loop end and final report"
summary: "When the roadmap holds no planned row, the agent sets the north star to `status: achieved`, writes a report, and stops."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0010 - Loop end and final report

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

The loop needs a clear end, so it doesn't invent work past the goal.

## Decision

When the roadmap holds no planned row, the agent sets the north star to `status: achieved`, writes a report, and stops.

- The north-star skill sets `status: achieved` in `plan/north-star.md`.
- It writes `plan/north-star-report.md` from `templates/north-star-report.template.md`.
- The report lists shipped features, PRs, ADRs, stops, and open backlog items.
- The human can extend the north star and set `status: active` to restart the loop.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Run until the human stops it | No end logic | The agent invents work | Scope creep |
| End after a fixed count | Predictable | Unrelated to the goal | Arbitrary |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | When the roadmap holds no planned row, the agent sets the north star to `status: achieved`, writes a report, and stops. |

## Consequences

**Positive:**
- A clear end state and one summary for the human.

**Negative:**
- The agent judges when the roadmap covers the goal.

**Risks:**
- The roadmap ends early. The human extends the north star.

## Related ADRs

- ADR-0003 - depends-on

## Supersedes

- None

## Superseded By

- None
