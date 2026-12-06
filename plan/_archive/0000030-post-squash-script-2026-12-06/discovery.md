---
title: "Discovery - 0000030-post-squash-script"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000030-post-squash-script

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds ten runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 6b90fb5 plus the PR 16 records.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.10.0` from `product.yml`.
- Backlog: 0000024 belongs to this row. Entries 0000025 to 0000028 belong to later rows.
- Baseline: 119 tests, 0 failures.

## Pack findings that bear on this run

- North-star Step 5 items 1, 6, 7, and 8 describe the CI wait, the close-run wait, and the post-squash records in prose.
- The agent ran two scratchpad helpers for those steps in each run since PR 12: a shell wait loop and a Python records script.
- The records helper writes the `Merged:` marker at the record time. PR 14 and PR 16 each show a gap of about 30 seconds from `closed_at`.
- `build-log-close.mjs` already closes the P4 block from a given time.
- `merge-guard` blocks a Bash command that holds `gh`, `api`, and the guarded word. A script file can hold the words, and the command that runs it does not.
