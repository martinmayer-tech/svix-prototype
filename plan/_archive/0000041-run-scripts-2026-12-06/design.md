# Design - 0000041-run-scripts

## Feature
- Problem: the P0 start and the P4 archive run by hand. The baseline then runs before the P0 block, and the agent types the build report table.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds sixteen runs.
- Feature ID: 0000041-run-scripts
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I start and archive a run with one command each. The log then times every step and the report matches it.
- Expected behaviour: see AC-1 to AC-3 in the feature brief.
- Acceptance check: AC-1 to AC-3.
- Version: 0.16.0 to 0.17.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: the scripts write local files only, refuse symlinks in the paths they write, and never run git writes. Data classification: internal.
- Observability: each script prints what it wrote and the literal paths to commit.

## Engineering Layer
- Stack: Node.js ES modules, Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- `scripts/run-start.mjs {feature-id} [--skills S] [--notes N]`, run from the repo root:
  - Refuses an existing `plan/current/`, a feature id with no roadmap row, a row that is not `planned`, or another `active` row.
  - Deletes a stale `plan/.run-speed` and any `plan/.run-mode`.
  - Reads `speed` from `plan/north-star.md`, else `standard`.
  - Sets the row to `active` and appends `{time}: {feature-id} set to active (first planned row).` to the change log.
  - Writes `plan/.orchestrator-active`, `plan/.orchestrator-ack`, and `plan/.run-speed`.
  - Runs `build-log-phase.mjs init` and `open 0`, then prints the baseline command from `baseline-command.mjs`.
- `scripts/run-archive.mjs {feature-id}`, run from the repo root after the Summary:
  - Refuses a missing `plan/current/build-report.md`, or a log that fails `build-log-check.mjs`.
  - Picks `plan/_archive/{feature-id}-{date}/`, with `-2` and onwards when it exists.
  - Writes the build report: the title, the run speed, a `## Phases` table from the log, the agent's sections from `plan/current/build-report.md`, and the `workflow-metrics.mjs` output.
  - Copies `plan/current/` to the archive, then removes `plan/current/` and the sentinels.
  - Prints the literal `git add -A` paths to commit.
- `RAVINTIO_MARK_CLOCK` sets the time for tests, as in the other build-log scripts.
- Rules: `p0-start-baseline`, `p0-start-sentinel`, and `p0-start-build-log` name `run-start.mjs`. Ship Steps 5, 6, and 8 name `run-archive.mjs`. The template comment names `build-log-phase.mjs`.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 to F-003 in the brief.
- Out: git commits and the baseline run.
- Deferred: none.

## Assumptions
- The roadmap keeps its table and change-log shape. Impact if wrong: `run-start.mjs` refuses and the agent sets the row by hand.

## Risks
- `run-archive.mjs` deletes `plan/current/` after a partial copy. Likelihood low, impact high. Mitigation: it compares the copied file list with the source before it deletes.

## Dependencies
- Upstream: 0000035 for `build-log-phase.mjs`, and 0000040 for the merged-log check.
- Downstream: every later run.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 09:35 AM UTC
