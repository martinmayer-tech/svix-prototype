---
title: "ADR 0023: Four-feature roadmap for the review backlog"
summary: "Backlog 0000023 to 0000028 split into CI tests, a post-squash script, host command docs, and log fidelity."
status: "accepted"
component: "ravintio-north-star"
version: "0.9.0"
---
# ADR-0023 - Four-feature roadmap for the review backlog

**Skill:** north-star
**Feature:** 0000029-ci-pack-tests
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

The north star asks for six backlog entries from the 0000020 to 0000022 workflow review: 0000023 to 0000028. One adds tests to CI, and one adds scripts for Step 5. Two correct host command guidance. Two change what the build log records.

## Decision

Four features, in this order:

1. `0000029-ci-pack-tests`: 0000023. CI runs the pack suite on every PR.
2. `0000030-post-squash-script`: 0000024. Pack scripts run the CI wait and the post-squash records.
3. `0000031-host-command-docs`: 0000025 and 0000026. Both correct the commands the docs tell the agent to run on this host.
4. `0000032-log-fidelity`: 0000027 and 0000028. Both change build-log records and their checks.

CI tests go first, so CI checks each later PR. The post-squash script goes second, so the later runs use it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One feature per backlog entry | Smallest PRs | Six full runs. 0000025 and 0000026 touch the same guidance | Rework on shared files |
| One feature for all six | One run | A diff across CI, scripts, docs, and the log format | Harder to review and to revert |
| Log fidelity first | Later runs record seconds | Later PRs run without CI tests | CI tests protect every later change |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | CI workflow, new scripts, ship and north-star skills, hook message, build-log scripts, and tests |

## Consequences

**Positive:**
- CI checks the pack suite on PR 16 onwards.

**Negative:**
- Four PRs plus a loop-end PR.

**Risks:**
- A CI test step lengthens each run. The suite takes under 30 seconds locally.

## Related ADRs

- ADR-0019 - related-to

## Supersedes

- None

## Superseded By

- None
