---
title: "Discovery - 0000031-host-command-docs"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000031-host-command-docs

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds eleven runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 7a65f0a plus the PR 17 records.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.11.0` from `product.yml`.
- Backlog: 0000025 and 0000026 belong to this row. 0000027 and 0000028 belong to the next row.
- Baseline: 128 tests, 0 failures.

## Pack findings that bear on this run

- Ship rule `rm-ship-option1-commands` shows `gh pr create` first, and the REST form as a comment.
- Ship rule `shp-pr-attribution-check` opens with "Before `gh pr create`".
- Ship rule `shp-pr-request-file` already names the `--input {file}` form that raised PR 12 to PR 17.
- `park.mjs` runs `gh pr list` and `gh pr create` in code. The session commands reference describes what the script does, so its text matches the code.
- The `merge-guard` message names the Write tool for files and the PR create form. It names no tool for a search.
- `merge-guard` blocked a `grep` and two heredocs in this north star. None of them ran a merge.
