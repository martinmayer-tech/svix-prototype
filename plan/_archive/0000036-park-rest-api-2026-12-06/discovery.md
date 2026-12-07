---
title: "Discovery - 0000036-park-rest-api"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000036-park-rest-api

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds fourteen runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main b1e203c plus the PR 21 records.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.14.0` from `product.yml`.
- Backlog: 0000033 belongs to this row. No other entry is open.
- Baseline: 142 tests, 0 failures.

## Pack findings that bear on this run

- `skills/ravintio-orchestrator/scripts/park.mjs` runs `gh pr list` and `gh pr create` in `finishPr`. The host refuses both.
- Rule `resume-park` runs `gh pr list --head chore/park-{feature-id} --state all`.
- The Park Command text names `park.mjs park` with no repository argument.
- No pack test runs `park.mjs`.
- `tests/gh-fake.mjs` serves responses by the last argument, which it takes as the API path. It logs the path only.
- `build-log-phase.mjs init` crashed with ENOENT, because `plan/current/` did not exist. A crash is not one of its exit 2 refusals.
