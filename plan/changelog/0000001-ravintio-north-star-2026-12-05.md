# Changelog (0000001-ravintio-north-star, 05 DEC 2026)

**Feature:** RAVINTIO North Star, the pack that runs a feature loop from a loose north star
**Version:** 0.1.0
**PR:** [#1](https://github.com/martinmayer-tech/svix-prototype/pull/1)

## What changed

- The pack folder `ravintio-zero/` is now `ravintio-north-star/`. Every live path and product name follows the rename.
- A new `ravintio-north-star` skill owns the outer loop. It reads `plan/north-star.md`, writes `plan/roadmap.md`, runs each feature, merges it, and writes a final report.
- New templates: `north-star.template.md`, `roadmap.template.md`, and `north-star-report.template.md`.
- The agent confirms each design against the north star. `gate-write` blocks code until `plan/current/design.md` holds a confirmation line.
- `merge-guard` allows two exact squash-merge shapes and blocks every other merge command.
- `check-pr-into-main` passes `claude/` and `ccr-` session branches beside `feat/`.
- `resume-detect` reports the north-star state and the next roadmap feature.
- `consistency-check` flags an ADR with no `**Decided by:**` line.
- The phase skills have no run modes and no human gates. The stops cover real risks and north-star conflicts only.
- The pack has its own suite: 71 tests under `ravintio-north-star/tests/`.

## Why

The human wants one way of working: write a loose north star, then let the agents plan, build, and merge each feature with good practice. A third product, RAVINTIO North Star, sits beside Framework and Zero.

## Deviations

- Node 22 doesn't run a bare test folder, so the suite command uses a quoted glob.
- REQ-005 AC-2 names a raw API merge call instead of `git merge`.
- `gate-write` now enforces the confirmation line. Nothing checked it before.
- A new dependency is no longer a stop. The agent records it in an ADR.
- `docs/architecture-overview.md` holds the component registry and the dependency graph, because the repo has one component.
- Ship fixed `build-log-check.mjs`. It counted the P0 `product.yml` commit as P2 work.

## Validation results

- 71 of 71 tests pass. P3 ran 69 of 69 in a clean clone. Ship added 2 tests for a check fix.
- 20 of 25 criteria verified by a run. 5 rest on skill text.
- Security: 0 critical, 0 high, 1 medium, 4 low, 2 informational.
- Consistency, docs, version, and doctor checks pass.

## Skipped phases

None
