---
title: "ADR 0025: Run the CI waits and post-squash records from pack scripts"
summary: "Two scripts replace the scratchpad helpers for Step 5, and Merged takes the PR closed_at time."
status: "accepted"
component: "ravintio-north-star"
version: "0.11.0"
---
# ADR-0025 - Run the CI waits and post-squash records from pack scripts

**Skill:** plan
**Feature:** 0000030-post-squash-script
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

North-star Step 5 describes the CI waits and the post-squash records in prose (backlog 0000024). The agent wrote scratchpad helpers for them, which a new session loses. The helper wrote `Merged:` at the record time, about 30 seconds after the squash.

## Decision

- `scripts/ci-wait.mjs` runs both waits: `checks` before the squash, and `close` before the reset.
- `scripts/post-squash.mjs` writes the post-squash records in one call. `Merged:` takes the PR `closed_at`.
- Both call `gh api` with an argument array. `RAVINTIO_GH` names a fake `gh` for tests.
- `post-squash.mjs` reads every input before its first write, and exits 2 with no change on any refusal.
- Both take `--repo owner/repo`, because the remote URL can name a proxy.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| One script for the waits and the records | One command | The squash sits between the check wait and the close wait | Step 5 needs them apart |
| Keep the prose and ship the helpers as examples | No new code | Each session still writes its own copy | The gap stays open |
| Read the repo from `git remote` | One argument fewer | A cloud session remote names a local proxy | Wrong repo on this host |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Two scripts, two tests, and Step 5 |

## Consequences

**Positive:**
- Every session runs the same waits and records.
- `Merged:` matches GitHub.

**Negative:**
- Two more scripts to maintain.

**Risks:**
- A GitHub API change breaks the reads. The script exits 2 and writes nothing.

## Related ADRs

- ADR-0020 - related-to
- ADR-0021 - related-to

## Supersedes

- None

## Superseded By

- None
