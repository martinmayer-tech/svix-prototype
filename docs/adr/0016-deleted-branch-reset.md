---
title: "ADR 0016: Reset the session branch after the cleanup run"
summary: "After a squash the loop waits for the PR close run, then pushes with a lease or with -u by the remote state."
status: "accepted"
component: "ravintio-north-star"
version: "0.4.0"
---
# ADR-0016 - Reset the session branch after the cleanup run

**Skill:** plan
**Feature:** 0000012-deleted-branch-reset
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

ADR-0008 resets a one-push-branch host with `--force-with-lease`. The `cleanup-branch` CI job deletes the head branch of each merged PR on the close event. It deleted the session branch after PR 3, 4, 5, and 6. The lease push then fails, and a push before the job ends can lose the new branch to the job.

## Decision

- Step 5 waits for the latest run on the PR head to end, for up to 5 minutes. That run is the close run.
- The agent fetches with `--prune` and resets the local branch with `git checkout -B {branch} origin/main`.
- A remote branch that still exists gets `git push --force-with-lease origin {branch}`.
- A deleted remote branch gets `git push -u origin {branch}` with no force.
- The CI job stays as it is.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Skip `ccr-*` and `claude/*` heads in the cleanup job | No deletion, so the lease push works | Stale session branches stay on the remote after the session ends | A loop fix covers both cases without a CI change |
| Push at once, with no wait | Faster | Races the cleanup job, which can delete the new push | Loses work |
| Always push with `-u` and no force | One command | Fails when the branch still exists with the old history | Needs the lease case |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | North-star skill Step 5 item 6 |

## Consequences

**Positive:**
- The loop goes on after a squash with no stop and no race.

**Negative:**
- Each squash adds a short wait for the close run.

**Risks:**
- The close run takes over 5 minutes. The agent then checks the remote and pushes by the rule that fits, and the job can still delete that push. A second `git ls-remote` before the next PR finds that case.

## Related ADRs

- ADR-0008 - extends
- ADR-0014 - depends-on

## Supersedes

- None

## Superseded By

- None
