---
title: "ADR 0015: Ship sets the version first and writes post-PR records after the merge"
summary: "Ship moves the version bump before the archive. The CI marker and the changelog PR link move to the post-merge commit."
status: "accepted"
component: "ravintio-north-star"
version: "0.3.0"
---
# ADR-0015 - Ship sets the version first and writes post-PR records after the merge

**Skill:** plan
**Feature:** 0000011-ship-step-order
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

Backlog 0000004: ship archived `plan/current/` in Step 4 and set the version in Step 6. `gate-write` then blocked the `product.yml` write. Backlog 0000006: the CI marker rule named `gh run view`, which the host refuses, and an order that can't happen. Each record commit after the PR started CI again.

## Decision

- Step 4 is the version bump, Step 5 the archive, Step 6 the build assessment. Steps 7 to 10 keep their numbers.
- Ship has no fast batch. The only unit left after the archive is the assessment.
- The changelog `PR:` field stays `pending` at ship. The north-star skill's post-merge commit sets the link and appends the `CI duration:` marker.
- The CI marker uses `gh api repos/{owner}/{repo}/actions/runs?head_sha={sha}`.
- `workflow-metrics.mjs` prints `not measured` for the CI row when no marker exists. The value still counts as 0 against the threshold.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Exempt `product.yml` in `gate-write` | No step change | Weakens the design gate for one file | A gate exception hides an order fault |
| Keep the archive first and keep `design.md` until Step 8 | Small text change | Breaks "archive moves all of `plan/current/`" | Splits the archive |
| Step "3b" for the version | Keeps later numbers | Odd numbering in a skill read every run | Renumbering 4 to 6 costs one grep |
| Rerun metrics after the merge to fill the CI row | A real CI number in the report | A second report write after the merge | `not measured` states the truth at ship |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | `ravintio-ship`, `ravintio-north-star` skill Step 5, `workflow-metrics.mjs`, `pipeline-reference.md` |

## Consequences

**Positive:**
- Ship runs with no workaround, and CI runs once per PR head.

**Negative:**
- The PR body and the build report never hold a CI duration.

**Risks:**
- A reader expects the old step numbers. The P3 grep checks the pack.

## Related ADRs

- ADR-0007 - related-to
- ADR-0014 - depends-on

## Supersedes

- None

## Superseded By

- None
