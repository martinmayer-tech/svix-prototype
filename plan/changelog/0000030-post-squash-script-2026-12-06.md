# Changelog (0000030-post-squash-script, 06 DEC 2026)

**Feature:** Post-squash script
**Version:** 0.11.0
**PR:** [#17](https://github.com/martinmayer-tech/svix-prototype/pull/17)

## What changed

- A new `scripts/ci-wait.mjs` waits for the PR check runs before the squash, and for the close run after it.
- A new `scripts/post-squash.mjs` writes the post-squash records in one call:
  - the shipped roadmap row and its change-log line
  - the CI duration marker
  - the `Merged:` marker at the PR's `closed_at` time
  - the changelog PR link and the P4 close
- It reads everything first, and exits 2 with no change on any refusal.
- North-star Step 5 items 1, 6, and 7 call the scripts.
- `component.yml`, `pipeline-reference.md`, and the architecture overview name the scripts.
- ADR-0025 records the choices.

## Why

- Backlog 0000024: the agent ran scratchpad helpers for the CI waits and records, and the `Merged:` marker took the record time.

## Deviations

- The 0000029 post-squash commit edited the accepted ADR-0024 in place. The docs ship check caught it, and the note moved to a `## Revision` section.

## Validation results

- Pack suite: 128 of 128 pass in a clean clone.
- `ci-wait.mjs` ran live against the PR 16 head in both modes.
- Security review: one low finding, accepted.

## Skipped phases

None
