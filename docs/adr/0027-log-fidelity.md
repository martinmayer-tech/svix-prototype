---
title: "ADR 0027: Record wall clocks in seconds and refuse a same-second GREEN"
summary: "Phase blocks gain an optional seconds row. build-log-mark.mjs refuses a GREEN in the same second as its RED."
status: "accepted"
component: "ravintio-north-star"
version: "0.13.0"
---
# ADR-0027 - Record wall clocks in seconds and refuse a same-second GREEN

**Skill:** plan
**Feature:** 0000032-log-fidelity
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

Most short phases read 0 minutes, so the build log hides their cost (backlog 0000027). A docs unit logged RED, GREEN, and Done in one second, and only the review skill named the rule against it (backlog 0000028).

## Decision

- Each phase block gains a `Wall clock (s)` row, and the Summary a `Total wall clock (s)` row. The minute rows stay.
- `build-log-check.mjs` checks a seconds row exactly, where one exists. An old log with no seconds row still passes.
- `build-log-close.mjs` sets both seconds rows at the squash time, where they exist.
- `build-log-mark.mjs` refuses a GREEN in the same second as the unit's latest RED. `RAVINTIO_MARK_CLOCK` sets the time for tests.
- The implement skill says to run the unit's check between RED and GREEN. A docs unit's check is a test that reads the doc, or the docs ship check.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Replace minutes with seconds | One row | Breaks every archived log, the metrics, and the review check | Old logs must stay valid |
| Let a docs unit log `Skipped: RED` | No fake RED | Done needs RED and GREEN for a docs unit, as check 7 requires | A docs unit has a real check to run |
| Refuse Done in the same second as GREEN | Stricter | Done follows GREEN at once by design | GREEN and Done share a second in every run |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | The template, three scripts, the implement skill, and three rules |

## Consequences

**Positive:**
- Each phase shows its cost in seconds.
- RED and GREEN for a unit always sit at least one second apart.

**Negative:**
- One more row per phase block.

**Risks:**
- A fast unit sees a refusal. The refusal changes no file.

## Related ADRs

- ADR-0020 - related-to

## Supersedes

- None

## Superseded By

- None
