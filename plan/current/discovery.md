---
title: "Discovery - 0000012-deleted-branch-reset"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000012-deleted-branch-reset

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds 0000001, 0000003, and 0000011` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h, reset to origin/main b93f95d plus the PR 6 records. CI deleted the remote branch after PR 6.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.3.0` from `product.yml`.
- Backlog: 0000002 belongs to this row. Five entries wait for later rows.
- Baseline: 91 tests, 0 failures.

## Pack findings that bear on this run

- North-star skill Step 5 item 6 resets a one-push-branch host with `git push --force-with-lease`. It has no case for a deleted remote branch.
- The `cleanup-branch` job in `.github/workflows/ravintio.yml` deletes the head branch of every merged same-repo PR. It runs on the `closed` event, a few seconds after the squash.
- In runs 0000003 and 0000011 the job deleted the session branch after every PR: PR 3, 4, 5, and 6.
- A push before the close run ends races the job. The job checks that the ref exists, then deletes it, so it could delete a fresh push.
- ADR-0008 records the lease reset and names a failed reset as a stop.
