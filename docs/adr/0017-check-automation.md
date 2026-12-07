---
title: "ADR 0017: Read TAP in the baseline script and check docs at the P2 close"
summary: "baseline-failures.mjs detects node:test TAP output. ravintio-implement runs the docs ship check before its full suite."
status: "accepted"
component: "ravintio-north-star"
version: "0.5.0"
---
# ADR-0017 - Read TAP in the baseline script and check docs at the P2 close

**Skill:** plan
**Feature:** 0000013-check-automation
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

`product.yml` sets `baselineCommand` to `node --test`, which prints TAP. `baseline-failures.mjs` reads only the pack runner format, so each run wrote the baseline by hand. P2 also runs no docs ship check. In 0000003, `docs-check ship` first flagged a stale doc at P4.

## Decision

- The script picks the format by its totals line. `Feature suites:` selects the pack runner parser. `# tests {n}` selects the TAP parser.
- The TAP parser counts each `not ok` line with no indent. It skips `# TODO` lines and drops other directives from the name.
- `ravintio-implement` runs `docs-check.mjs ship` after the last docs land and before the full suite.
- P4 Step 3 keeps its own docs check.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Wrap `node --test` in `run-tests.sh` | One format | Changes the command every repo sets | Repos with other runners gain nothing |
| Use a JSON reporter | Exact structure | node:test has no built-in JSON reporter | Needs a dependency |
| Count failed files, not tests | Stable names | `node --test` names a file only when it fails to load | Loses the test name |
| Move the docs check from P4 to P2 | One run | A P3 fix can stale a doc again | P4 is the last gate |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | `scripts/baseline-failures.mjs`, P0 start step 3, `p3-baseline-check`, `ravintio-implement` |

## Consequences

**Positive:**
- P0 and P3 run the baseline script with no manual step.
- P2 finds a stale living doc before the full suite.

**Negative:**
- The parser keys on the node:test layout.

**Risks:**
- A new node release changes the TAP indent. The nested sample test fails first.

## Related ADRs

- ADR-0014 - depends-on

## Supersedes

- None

## Superseded By

- None
