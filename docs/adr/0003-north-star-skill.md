---
title: "ADR 0003: A north-star skill owns the outer loop"
summary: "A new `ravintio-north-star` skill owns the roadmap, the feature pick, the merge, and the final report."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0003 - A north-star skill owns the outer loop

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

The orchestrator runs P0 and routes one feature through P1 to P4. Nothing yet loops over many features. The cut removed the old initiative driver.

## Decision

A new `ravintio-north-star` skill owns the roadmap, the feature pick, the merge, and the final report.

- Add `skills/ravintio-north-star/SKILL.md`.
- The skill writes and keeps `plan/roadmap.md`, picks the next row, and hands it to the orchestrator.
- After ship merges, the skill marks the row `shipped` and loops.
- The orchestrator keeps P0 and phase routing for one feature.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Fold the loop into the orchestrator | One skill fewer | The orchestrator grows past its text budget | Mixes two concerns |
| Restore the initiative skill | Existing text | Built for human-run waves, with heavy state | Too much to adapt |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | A new `ravintio-north-star` skill owns the roadmap, the feature pick, the merge, and the final report. |

## Consequences

**Positive:**
- Clear split between the outer loop and one feature run.

**Negative:**
- One more skill to load at each feature boundary.

**Risks:**
- The two skills disagree on state. Both read the same files: the roadmap and `plan/.orchestrator-active`.

## Related ADRs

- ADR-0002 - depends-on
- ADR-0010 - related-to

## Supersedes

- None

## Superseded By

- None
