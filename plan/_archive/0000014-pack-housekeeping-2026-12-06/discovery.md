---
title: "Discovery - 0000014-pack-housekeeping"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000014-pack-housekeeping

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds five runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main e86d0f9 plus the PR 8 records. Remote branch pushed again with -u.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.5.0` from `product.yml`.
- Backlog: 0000008, 0000009, and 0000010 belong to this row. No other entry is open.
- Baseline: 99 tests, 0 failures.

## Pack findings that bear on this run

- Rule `p0-gate-pack-paths` tells the agent to list `src/ravintio-north-star/`. This repo has no such folder. The live copy is `.claude/`.
- `em-dash-guard.mjs`, `prose-check.mjs`, and `version-files.mjs` name `src/ravintio-north-star/` for the upstream repo layout. Their code handles a missing folder.
- Setup copies `skills/` to `.claude/skills/` and `hooks/enforcement/` to `.claude/hooks/enforcement/`. `.gitignore` holds `.claude/`. No phase skill refreshes the copy after a pack edit.
- `merge-guard.mjs` blocks any command that holds `gh`, `api`, and the guarded word. Ship Step 9 already shows `-F body=@{file}`, but no rule says to write the body with the Write tool. The block message names no create form.
- PR 8 used `gh api ... pulls --input {file}`. The guard passed it.
- Setup appends `plan/.initiative-ack` and `plan/.prefix-misses.log` to a consumer `.gitignore`. It appends neither `plan/.run-speed` nor `plan/.orchestrator-loaded`.
- Two hooks add `plan/.orchestrator-loaded` to `.git/info/exclude` at their first run.
- Ship Step 9 says to run `check-attribution.mjs` on the PR body. In 0000013 the agent skipped it and wrote the host footer itself.
