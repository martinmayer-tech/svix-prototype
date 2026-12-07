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
- CI allows the exact host PR footer on a `claude/` or `ccr-` head only (ADR-0011). Local sessions stay fully enforced.
- Setup creates `plan/backlog/.next-id` and `plan/backlog/index.md`. The loop's first step commits both together.
- The pack has its own suite: 83 tests under `ravintio-north-star/tests/`.

## Why

The human wants one way of working: write a loose north star, then let the agents plan, build, and merge each feature with good practice. A third product, RAVINTIO North Star, sits beside Framework and Zero.

## Deviations

- Node 22 doesn't run a bare test folder, so the suite command uses a quoted glob.
- REQ-005 AC-2 names a raw API merge call instead of `git merge`.
- `gate-write` now enforces the confirmation line. Nothing checked it before.
- A new dependency is no longer a stop. The agent records it in an ADR.
- `docs/architecture-overview.md` holds the component registry and the dependency graph, because the repo has one component.
- Ship fixed `build-log-check.mjs`. It counted the P0 `product.yml` commit as P2 work.
- Ship reopened the feature after PR 1 failed CI on the host footer. The human agreed the ADR-0011 caveat.
- The reopen moved the log back with `git mv`. `build-log-check.mjs` now follows renames to find the log's first commit.
- PR 1 then failed CI on the backlog index. No commit held it, and its generated sentence was passive. The human approved the reopen and any later reopen for a miss.

## Validation results

- 83 of 83 tests pass. P3 ran 69 of 69 in a clean clone. Ship added 14 tests for its fixes.
- 20 of 25 criteria verified by a run. 5 rest on skill text.
- Security: 0 critical, 0 high, 1 medium, 5 low, 2 informational.
- Consistency, docs, version, and doctor checks pass.

## Skipped phases

None
