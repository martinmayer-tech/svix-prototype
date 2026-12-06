---
title: "ADR 0021: Run the branch reset from one tested script"
summary: "A script holds the post-squash reset, and a bare-remote test drives both push paths."
status: "accepted"
component: "ravintio-north-star"
version: "0.8.0"
---
# ADR-0021 - Run the branch reset from one tested script

**Skill:** plan
**Feature:** 0000021-lease-push-test
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

ADR-0016 put the post-squash reset in north-star Step 5 as prose. The agent typed the commands after each squash. On this host CI deleted the branch after almost every squash, so the lease path had no test.

## Decision

- A new `scripts/branch-reset.mjs` runs the reset: dirty-tree check, `git fetch --prune`, `git checkout -B`, `git ls-remote`, and the push.
- It pushes with `--force-with-lease` when the remote branch exists, and with `-u` otherwise.
- Step 5 item 6 calls it after the close-run wait.
- A test drives both paths against a temp bare repository.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Test the prose with a shell script that copies the commands | No new script | The test and the skill can drift | Tests a copy, not the real path |
| Put the close-run wait in the script too | One call | Needs the GitHub API, so no offline test | Keeps the script testable |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | New `scripts/branch-reset.mjs`, north-star Step 5 item 6 |

## Consequences

**Positive:**
- Both push paths have a test that runs offline.
- The agent types one command after each squash.

**Negative:**
- One more script in the pack.

**Risks:**
- A host with a different remote name. The script takes `--remote`.

## Related ADRs

- ADR-0016 - extends
- ADR-0008 - related-to

## Supersedes

- None

## Superseded By

- None
