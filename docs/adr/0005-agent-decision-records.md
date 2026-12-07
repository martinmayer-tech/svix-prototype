---
title: "ADR 0005: ADRs name the decider"
summary: "Each ADR gains a `Decided by` field. The agent records every significant choice with the options it weighed."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0005 - ADRs name the decider

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

With no human gate, the human reviews choices after the fact. The ADR trail is the review surface.

## Decision

Each ADR gains a `Decided by` field. The agent records every significant choice with the options it weighed.

- The ADR template gains `**Decided by:** agent | human`.
- Small choices in one feature group into one ADR for that feature.
- The consistency check flags an ADR in the current run with no `Decided by` line.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A decisions table in the build log | Less ceremony | Hard to find later, and archived with the run | ADRs outlive runs |
| One ADR per choice | Fine grain | Noise for small choices | Groups read better |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Each ADR gains a `Decided by` field. The agent records every significant choice with the options it weighed. |

## Consequences

**Positive:**
- The human can audit and reverse any choice.

**Negative:**
- More files per feature.

**Risks:**
- The agent skips an ADR. The consistency check covers the field, not the coverage.

## Related ADRs

- ADR-0004 - related-to

## Supersedes

- None

## Superseded By

- None
