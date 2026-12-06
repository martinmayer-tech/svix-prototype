---
title: "ADR 0031: Three-feature roadmap for backlog 0000037 to 0000039"
summary: "The archived log check ships first, then the run start and archive scripts, then the park dry run."
status: "accepted"
component: "ravintio-north-star"
version: "0.15.0"
---
# ADR-0031 - Three-feature roadmap for backlog 0000037 to 0000039

**Skill:** north-star
**Feature:** 0000040-archive-log-check
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

The north star asks for the three entries from the 0000029 to 0000036 workflow review. Backlog 0000037 fixes the log check on archived logs. Backlog 0000038 adds scripts for the run start and the archive. Backlog 0000039 adds a park dry run. The three changes share no file.

## Decision

Three features, in this order:

1. `0000040-archive-log-check`: 0000037. The log check skips check 6 on a merged log, and a test checks every archived log.
2. `0000041-run-scripts`: 0000038. Pack scripts run the P0 start and the P4 archive, and write the build report phase table.
3. `0000042-park-dry-run`: 0000039. `park.mjs` gains `--dry-run`, and P3 runs it live.

The log check goes first, so the archive script in the second feature can run it on its output.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature for all three | One run | Three unrelated changes in one diff | Harder to review and to revert |
| Run scripts first | Later runs use them sooner | The archive script cannot check its output on `main` yet | The check fix is small and unblocks the test |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | The log check, two new scripts, the park script, rules that name them, and tests |

## Consequences

**Positive:**
- The workflow review can run the log check on every archive.

**Negative:**
- Three PRs plus a loop-end PR.

**Risks:**
- None beyond the per-feature risks.

## Related ADRs

- ADR-0028 - related-to

## Supersedes

- None

## Superseded By

- None
