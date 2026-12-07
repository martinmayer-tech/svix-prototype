---
title: "ADR 0019: Three-feature roadmap for the open backlog"
summary: "Backlog 0000015 to 0000019 split into run metrics, a lease push test, and review skills."
status: "accepted"
component: "ravintio-north-star"
version: "0.6.0"
---
# ADR-0019 - Three-feature roadmap for the open backlog

**Skill:** north-star
**Feature:** 0000020-run-metrics
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

The north star asks for five backlog entries: 0000015 to 0000019. Two touch build-log metrics, one adds a test for the branch reset, and two add review skills.

## Decision

Three features, in this order:

1. `0000020-run-metrics`: 0000015 and 0000016. Both change what the build log and `workflow-metrics.mjs` report.
2. `0000021-lease-push-test`: 0000017. A test drives the Step 5 reset against a local bare remote.
3. `0000022-review-skills`: 0000018 and 0000019. Both write a report for the human from the archives.

The metrics fix goes first, so the later runs record a full P4 time.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature per backlog entry | Smallest PRs | Five full runs, and 0000018 and 0000019 share sources and a template shape | Rework on shared files |
| One feature for all five | One run | A diff across metrics, tests, and new skills | Harder to review and to revert |
| Review skills first | The largest outcome lands early | Their runs would still record a short P4 time | Metrics first gives later runs true data |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Ship, the north-star skill, `workflow-metrics.mjs`, tests, and two new skills |

## Consequences

**Positive:**
- Each later run records a full P4 time.

**Negative:**
- Three PRs plus a loop-end PR.

**Risks:**
- A new skill needs a `.claude/` copy before the session can load it. The P2 copy step covers it.

## Related ADRs

- ADR-0014 - related-to

## Supersedes

- None

## Superseded By

- None
