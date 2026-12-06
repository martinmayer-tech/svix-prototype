# Changelog (0000014-pack-housekeeping, 06 DEC 2026)

**Feature:** Pack housekeeping
**Version:** 0.6.0
**PR:** [#9](https://github.com/martinmayer-tech/svix-prototype/pull/9)

## What changed

- Rule `p0-gate-pack-paths` names `ravintio-north-star/` and `.claude/`. It names `src/ravintio-north-star/` only where that folder exists.
- P2 copies each pack skill or hook edit to `.claude/`. P3 diffs the trees.
- Ship Step 9 writes the PR request file with the Write tool and runs the create call on its own.
- The `merge-guard` block message names the `--input` create form. The match rules stay as they were.
- The pack and repo `.gitignore` files and both setup lists ignore `plan/.run-speed` and `plan/.orchestrator-loaded`.
- ADR-0018 records the choices.

## Why

- Backlog 0000008: the gate named a missing folder, and no step refreshed `.claude/`.
- Backlog 0000009: the guard blocked PR create calls with an inline body.
- Backlog 0000010: two run files showed as untracked.

## Deviations

- `standards/hook-enforcement.md` also names the create form. The plan listed it under U2-create.

## Validation results

- Pack suite: 102 of 102 pass in a clean clone.
- The live guard printed the new message. `setup.sh` appended the new lines in a scratch repo.
- Security review: no finding.

## Skipped phases

None
