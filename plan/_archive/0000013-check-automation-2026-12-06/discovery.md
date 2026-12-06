---
title: "Discovery - 0000013-check-automation"
summary: "Raw discovery-pass findings: what the orchestrator knew before the self-check began."
---
# Discovery - 0000013-check-automation

> Created at the start of discovery (P0), before the first self-check answer, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the audit trail in `build-log.md`.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/ holds four runs` |
| Git pre-flight | `Branch ccr-fecc8ded-5vh61h on origin/main 4d2af41 plus the PR 7 records. Remote branch pushed again with -u.` |
| Skills inbox | `empty` |
| Track | `light` |

## Mode Findings

### Standard iterative

- Repo instructions: None.
- Version baseline: `0.4.0` from `product.yml`.
- Backlog: 0000005 and 0000007 belong to this row. Three entries wait for row 5.
- Baseline: 93 tests, 0 failures.

## Pack findings that bear on this run

- `scripts/baseline-failures.mjs` reads only the pack runner format: a `Failed suites:` list and a `Feature suites:` totals line. `record` exits 2 without the totals line.
- `product.yml` sets `baselineCommand` to plain `node --test`, which prints TAP. TAP ends with `# tests`, `# pass`, and `# fail` lines. A failed top-level test prints `not ok {n} - {name}` with no indent.
- No pack test covers `baseline-failures.mjs`.
- P0 start step 3 and P3 rule `p3-baseline-check` fall back to a manual step when the output is not in the pack runner format.
- `ravintio-implement` runs one full suite before P2 completes. It runs no `docs-check.mjs ship`. Ship runs it first, at P4 Step 3.
- In 0000003, `docs-check ship` flagged `docs/architecture-overview.md` at P4.
