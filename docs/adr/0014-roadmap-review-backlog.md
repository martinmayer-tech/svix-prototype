---
title: "ADR 0014: Four-feature roadmap for the review backlog"
summary: "The eight backlog entries from the 0000003 review group into four features by the pack area they change. Ship order ships first."
status: "accepted"
component: "ravintio-north-star"
version: "0.2.0"
---
# ADR-0014 - Four-feature roadmap for the review backlog

**Skill:** north-star
**Feature:** 0000011-ship-step-order
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

The north star asks for eight backlog entries: 0000002 and 0000004 to 0000010. Two of them break every feature run: the version bump block (0000004) and the deleted session branch (0000002).

## Decision

Four features, in this order:

1. `0000011-ship-step-order`: 0000004 and 0000006. Both change the step order in `ravintio-ship`.
2. `0000012-deleted-branch-reset`: 0000002. It changes Step 5 of the north-star skill and ADR-0008.
3. `0000013-check-automation`: 0000005 and 0000007. Both remove a manual step from a check.
4. `0000014-pack-housekeeping`: 0000008, 0000009, and 0000010. Paths, the PR guard note, and ignore rules.

The ship fix goes first, because every later feature ships through it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature per backlog entry | Smallest PRs | Eight full runs, and 0000004 and 0000006 edit the same steps | Rework on shared files |
| One feature for all eight | One run | A large diff across unrelated areas | Harder to review and to revert |
| Order by priority only | Simple rule | 0000002 before 0000004 would ship through the broken version step | Ship order blocks every feature |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Ship, loop, check scripts, hooks, and setup change across four features |

## Consequences

**Positive:**
- Each later feature ships through the fixed ship order.

**Negative:**
- Four PRs plus a loop-end PR.

**Risks:**
- A feature edits a skill the running session already loaded. The agent refreshes `.claude/` and rereads the skill before the next phase that uses it.

## Related ADRs

- ADR-0012 - related-to

## Supersedes

- None

## Superseded By

- None
