---
title: "Discovery - 0000029-ci-pack-tests"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000029-ci-pack-tests

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds nine runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 7704e4d plus the review and roadmap commits.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.9.0` from `product.yml`.
- Backlog: 0000023 belongs to this row. Entries 0000024 to 0000028 belong to later rows.
- Baseline: 116 tests, 0 failures.

## Pack findings that bear on this run

- `.github/workflows/ravintio.yml` matches `ravintio-north-star/hooks/ravintio.yml` byte for byte. Setup copies the pack file into a repo that has no workflow yet.
- The workflow has four jobs: `validate-branch`, `squash-before-main`, `cleanup-branch`, and `prose`. None runs a test.
- `product.yml` sets `baselineCommand` to `node --test 'ravintio-north-star/tests/*.test.mjs'`. The quoted glob needs Node 21 or later.
- The workflow pins `actions/checkout` by commit and uses no other action.
- A fresh clone with no git identity passes 116 of 116 with a shell-expanded glob, in about 2 seconds.
