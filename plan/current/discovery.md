---
title: "Discovery - 0000001-ravintio-north-star"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000001-ravintio-north-star

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `greenfield` |
| Detection signal | `No plan/_archive/, no docs/about.md, and src/ holds only README.md` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h, clean, HEAD f3e81d8. The host session allows pushes to this branch only. main holds only the initial commit.` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Greenfield

- Repo instructions (`ravintio-overrides/instructions/`): None. The folder does not exist.
- Version baseline: `0.1.0`
- Product manifest: `product.yml` is absent. `gate-write` blocks it until `design.md` exists.
- Backlog: `plan/backlog/` holds no entries. The counter starts at `0000002` after this run's id.
- Baseline: no test suite exists. `baseline-command.mjs` exits 3.

## Pack findings that bear on this run

- The pack is a cut-down copy of upstream RAVINTIO Zero 0.189.0 (commit `9c3e981`). The cut removed initiatives, the roadmap driver, and the merge queue.
- Hard Limit 1 in `CLAUDE.md` (from `templates/standard-boot.md`) and in the orchestrator skill needs a human-confirmed design before any code.
- `hooks/enforcement/gate-write.mjs` blocks writes outside `plan/` and `docs/` until `plan/current/design.md` exists. It also limits writes to the design's `## Component Paths`.
- `hooks/enforcement/merge-guard.mjs` blocks every agent merge. `scripts/check-pr-into-main.mjs` limits PRs into `main` to `feat/`, `chore/`, and `hotfix/` heads.
- The phase skills stop at gates in `gated` mode only. `autonomous` mode already runs P1 to P4 to a raised PR.
- `templates/product.template.yml` still says the pack suite runs when `baselineCommand` is absent. That text is stale since the cut.
- `setup.sh` and `setup.ps1` generate `plan/feature-structure.md` with text that fails the prose check: two semicolons and three passive phrases.
- The pack has no test suite of its own.
