---
title: "ADR 0008: Feature branches and host session branches"
summary: "Each feature cuts `feat/{feature-id}` from `origin/main`. A host with one push branch reuses it and resets it after each merge."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0008 - Feature branches and host session branches

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

This host session may push to one branch only. Zero's `check-pr-into-main` passes only `feat/`, `chore/`, and `hotfix/` heads.

## Decision

Each feature cuts `feat/{feature-id}` from `origin/main`. A host with one push branch reuses it and resets it after each merge.

- Cut `feat/{feature-id}` from `origin/main` where the host allows it.
- Otherwise reuse the session branch. After the merge, reset it to `origin/main` with `--force-with-lease`.
- `check-pr-into-main` passes `claude/` and `ccr-` heads like `feat/` heads.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A new `claude/` branch per feature | No force-push | The host may refuse unlisted branches | Not reliable here |
| Merge `main` back into the branch | No force-push | Squash merges leave duplicate history | Messy diffs |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Each feature cuts `feat/{feature-id}` from `origin/main`. A host with one push branch reuses it and resets it after each merge. |

## Consequences

**Positive:**
- The loop works on hosts with one push branch.

**Negative:**
- A force-push with lease on the session branch after each merge.

**Risks:**
- The reset fails. Ship then stops with `Blocked:`.

## Related ADRs

- ADR-0007 - related-to

## Supersedes

- None

## Superseded By

- None

## Revision

2026-12-05, feature 0000012-deleted-branch-reset, ADR-0016. The `cleanup-branch` CI job deletes the session branch on the PR close event, so the lease push failed after each squash. Step 5 now waits for the close run to end. It then resets the local branch. A remote branch that exists gets the lease push. A deleted one gets a push with `-u` and no force.
