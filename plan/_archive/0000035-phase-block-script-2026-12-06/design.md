# Design - 0000035-phase-block-script

## Feature
- Problem: the agent writes each build-log phase block and the Summary from scratch helpers that a new session loses.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds thirteen runs.
- Feature ID: 0000035-phase-block-script
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I open and close each phase block with one pack command. Every run then writes the same block with real times.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.13.0 to 0.14.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: the script writes one local file. It refuses a symlinked log and any value with a line break. Data classification: internal.
- Observability: each block and the Summary carry real clock reads.

## Engineering Layer
- Stack: Node.js ES modules, Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- `scripts/build-log-phase.mjs`, default log `plan/current/build-log.md`, `--log` to change it:
  - `init <feature-id> [--speed standard|fast] [--tool T] [--primary-model M] [--cheaper-model M]`: writes the template header and `## Phase Log`. Refuses an existing log.
  - `open <n> --skills S [--tier primary|cheaper] [--notes N]`: writes a `### P<n>: {name}` block from the template with `Start` read from the clock. Refuses n outside 0 to 4, an existing block for n, or another open block.
  - `close <n> [--agents N] [--mcp N] [--batches N]`: fills `End`, `Wall clock`, and `Wall clock (s)`, sets any counts given, and adds `- Complete: P<n> ({time})`. Refuses a missing or closed block.
  - `line <text>`: adds `- {text} ({time})` inside the newest block.
  - `summary --self-corrections N [--skipped list]`: closes P4 and appends the Summary, with each total worked out from the blocks. Refuses an existing Summary or a P4 block that is not open.
- `RAVINTIO_MARK_CLOCK` sets the time for tests, as in `build-log-mark.mjs`.
- A refusal exits 2 with one stderr line and changes no file.
- Rules `p0-start-build-log`, `phase-build-log-first`, `phase-close-block`, and ship Step 3 name the script.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 and F-002 in the brief.
- Out: unit markers and the post-squash P4 close.
- Deferred: none.

## Assumptions
- The template block shape stays stable. Impact if wrong: the script test fails on a template change.

## Risks
- The script writes a block the check rejects. Likelihood low, impact medium. Mitigation: a test runs a full script-written log through `build-log-check.mjs`.

## Dependencies
- Upstream: none.
- Downstream: each later run's build log.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 05:29 AM UTC
