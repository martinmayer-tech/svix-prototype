# Design - 0000020-run-metrics

## Feature
- Problem: the P4 time stops at Step 3 of ship, and each rework counts as unclassified.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds six runs.
- Feature ID: 0000020-run-metrics
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the human, I read a P4 time that covers all of ship, so that the report shows true times.
- User story US-002: As the human, I see each rework under its unit's class, so that the dispatch table shows which class needs rework.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.6.0 to 0.7.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: no auth change. Data classification: internal.
- Observability: the build log gains a `P4 closed:` line with the new end time.

## Engineering Layer
- Stack: Node 22, Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- Close script: `node build-log-close.mjs <log> --end <iso>`. It rewrites the P4 `End` and `Wall clock` rows and the `Total wall clock` row. It appends `P4 closed: {iso}` above the Summary divider. It exits 2 with no change when the log lacks a P4 block or Summary, or when the end is before the P4 start.
- Rework form: `Rework: REQ-{nnn} ({unit}): {reason} ({timestamp})`. The unit is optional. The metrics script records the class and tier of each classified `Done:` line by unit name too.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 and F-002 in the brief.
- Out: backlog 0000017 to 0000019, and `build-log-check.mjs` rules.
- Deferred: nothing.

## Assumptions
- The archived log holds one P4 block and one Summary table. Impact if wrong: the script exits 2, and the provisional P4 time stays.

## Risks
- The rewrite breaks the build-log check. Likelihood low, impact medium. Mitigation: a test runs `build-log-check.mjs` on the closed log.

## Dependencies
- Upstream: none.
- Downstream: every later build report.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 02:19 AM UTC
