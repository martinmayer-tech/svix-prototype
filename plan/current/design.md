# Design - 0000032-log-fidelity

## Feature
- Problem: whole-minute wall clocks hide short phases, and a docs unit can log all three markers at one time.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds twelve runs.
- Feature ID: 0000032-log-fidelity
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the human, I see each phase time in seconds, so that a short phase still shows its cost.
- User story US-002: As the human, I see a real check between RED and GREEN, so that the markers mean what they say.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.12.0 to 0.13.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: `RAVINTIO_MARK_CLOCK` sets the marker time for tests only. It must match the ISO-8601 UTC form. Data classification: internal.
- Observability: the seconds rows add detail to the build report.

## Engineering Layer
- Stack: Node.js ES modules, Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- Template: a `Wall clock (s)` row after each `Wall clock` row, and a `Total wall clock (s)` row in a Summary example.
- `build-log-check.mjs`: a `Wall clock (s)` row, where present, is a whole number equal to End minus Start in seconds. A log with no such row passes.
- `build-log-close.mjs`: sets the P4 `Wall clock (s)` and the Summary `Total wall clock (s)` rows where they exist.
- `build-log-mark.mjs`: GREEN exits 2 when the unit's latest RED holds the same second. `RAVINTIO_MARK_CLOCK` replaces the clock for tests.
- Implement skill: a rule that a unit runs its check between RED and GREEN. A docs unit's check is a test that reads the doc, or the docs ship check.
- Phase-close rule, ship Step 3, and workflow review check 3 name the seconds row.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 and F-002 in the brief.
- Out: a phase block script.
- Deferred: 0000034.

## Assumptions
- A real check takes at least one second. Impact if wrong: a fast unit sees a refusal and marks again.

## Risks
- The new check fails an old archived log. Likelihood low, impact medium. Mitigation: the seconds row is optional, and a test runs the check on a log with no seconds row.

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
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 04:33 AM UTC
