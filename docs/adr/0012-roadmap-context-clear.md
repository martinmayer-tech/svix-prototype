---
title: "ADR 0012: One-feature roadmap for the context-clear wording"
summary: "The test north star becomes one roadmap row that rewords the context hygiene rules. Backlog 0000002 stays out."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0012 - One-feature roadmap for the context-clear wording

**Skill:** north-star
**Feature:** 0000003-context-clear-wording
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

The north star asks for a short test run that fixes the context-clear wording. Its limits keep the change to that wording and its records. Backlog entry 0000002 is open with high priority.

## Decision

The roadmap holds one feature, `0000003-context-clear-wording`.

- One row ships one visible outcome: rules the agent can follow.
- Backlog 0000002 stays out, because the north-star limits exclude other pipeline behaviour.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Fold backlog 0000002 into the feature | Clears a high-priority entry | Changes branch reset behaviour | Breaks the north-star limit |
| Two rows: wording, then a hook check | Enforces the rule | No hook can see a clear prompt reliably | Out of scope for a short test |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | The orchestrator's context hygiene references change wording |

## Consequences

**Positive:**
- A short run that tests the full loop.

**Negative:**
- Backlog 0000002 stays open.

**Risks:**
- None beyond a normal feature run.

## Related ADRs

- ADR-0003 - related-to

## Supersedes

- None

## Superseded By

- None
