---
title: "ADR 0028: Two-feature roadmap for backlog 0000033 and 0000034"
summary: "A phase block script ships first, then the park script moves to the REST API."
status: "accepted"
component: "ravintio-north-star"
version: "0.13.0"
---
# ADR-0028 - Two-feature roadmap for backlog 0000033 and 0000034

**Skill:** north-star
**Feature:** 0000035-phase-block-script
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

The north star asks for the two open backlog entries. Backlog 0000034 asks for a pack script that opens and closes build-log phase blocks. Backlog 0000033 asks for `park.mjs` to use the REST API in place of `gh pr`. The two changes share no file.

## Decision

Two features, in this order:

1. `0000035-phase-block-script`: 0000034. A tested pack script writes and closes each phase block.
2. `0000036-park-rest-api`: 0000033. `park.mjs` uses the REST API, with tests.

The phase block script goes first, so the second run writes its log with it and gives it a live run.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature for both | One run | Two unrelated changes in one diff | Harder to review and to revert |
| Park first | Clears the older entry first | The second run still uses the scratch helper | The script gets no live run inside this north star |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | A new build-log script, the park script, skills that name them, and tests |

## Consequences

**Positive:**
- A new session can open and close phase blocks with no scratch helper.

**Negative:**
- Two PRs plus a loop-end PR.

**Risks:**
- None beyond the per-feature risks.

## Related ADRs

- ADR-0023 - related-to

## Supersedes

- None

## Superseded By

- None
