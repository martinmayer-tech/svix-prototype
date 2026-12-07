# Changelog (0000012-deleted-branch-reset, 05 DEC 2026)

**Feature:** Deleted branch reset
**Version:** 0.4.0
**PR:** [#7](https://github.com/martinmayer-tech/svix-prototype/pull/7)

## What changed

- North-star skill Step 5 waits for the PR close run to end before any push, for up to 5 minutes.
- The agent resets the session branch with `git checkout -B` to `origin/main` after `git fetch --prune`.
- A remote branch that exists gets the lease push. A branch that CI deleted gets a push with `-u` and no force.
- The agent checks the remote branch again before the next PR.
- ADR-0008 gains a revision. ADR-0016 records the choice.
- Two new tests in `tests/north-star.test.mjs`.

## Why

Backlog 0000002: the CI cleanup job deleted the session branch after every squash, so the lease push failed. A push before the job ended could also lose the new branch.

## Deviations

None.

## Validation results

- Pack suite: 93 of 93 pass in a clean clone.
- The deleted-branch path ran live after PR 6.
- Security review: one low finding, accepted.

## Skipped phases

None
