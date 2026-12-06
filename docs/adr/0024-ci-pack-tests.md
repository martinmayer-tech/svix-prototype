---
title: "ADR 0024: Run the pack suite in a CI job with a shell glob"
summary: "A pack-tests job runs node --test on the pack suite for every open or updated PR, with no new action."
status: "accepted"
component: "ravintio-north-star"
version: "0.10.0"
---
# ADR-0024 - Run the pack suite in a CI job with a shell glob

**Skill:** plan
**Feature:** 0000029-ci-pack-tests
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

CI runs no tests (backlog 0000023). `product.yml` holds the quoted glob `node --test 'ravintio-north-star/tests/*.test.mjs'`, which needs Node 21 or later. The workflow pins one action, `actions/checkout`, by commit.

## Decision

Add a `pack-tests` job to `hooks/ravintio.yml` and its repo copy:

- The guard and scope match the `prose` job: PR events except close, and `contents: read`.
- The steps are the pinned checkout, `node --version`, and `node --test ravintio-north-star/tests/*.test.mjs`.
- The shell expands the glob, so the step runs on the runner's preinstalled Node.
- A test keeps the two workflow files identical.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Run `baselineCommand` from `product.yml` | One source for the test command | A consumer command can need dependencies the job lacks. The quoted glob needs Node 21 | Fails in a consumer repo or on Node 20 |
| Add `actions/setup-node` | Picks a Node version | A new third-party action and a new pin to review | No need, since the shell glob runs on Node 20 |
| Add a test step to the `prose` job | No new job | One failure hides the other, and the check name says prose | A separate check run reads more clearly |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Workflow template, repo copy, one test, and the CI docs |

## Consequences

**Positive:**
- A failing pack test blocks the merge.

**Negative:**
- Each PR adds one job of a few seconds.

**Risks:**
- The runner's Node changes. The `node --version` step logs it.
- A repo that edits its workflow copy fails the identity test. A repo with no copy skips it.

## Related ADRs

- ADR-0007 - related-to
- ADR-0023 - related-to

## Supersedes

- None

## Superseded By

- None

## Revision

2026-12-06, feature 0000029-ci-pack-tests, after PR 16. The runner reported Node v24.22.3, so the quoted glob would also run there. The shell glob keeps the step working on Node 20.
