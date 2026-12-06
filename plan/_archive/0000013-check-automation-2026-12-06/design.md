# Design - 0000013-check-automation

## Feature
- Problem: the baseline recorder can't read node:test output, and P2 runs no docs ship check. Each run needs a manual step for both.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds four runs.
- Feature ID: 0000013-check-automation
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I record and check the node:test baseline with the script, so that no run writes it by hand.
- User story US-002: As the agent, I run the docs ship check at the P2 close, so that a stale living doc shows before ship.
- Expected behaviour: `baseline-failures.mjs` detects TAP by a `# tests` line. It lists each top-level `not ok` test by name. P2 runs `docs-check.mjs ship` before its full suite.
- Acceptance check: AC-1 to AC-3 in the feature brief.
- Version: 0.4.0 to 0.5.0, a minor bump.

## Architecture Layer
- Latency: `record` on a 93-test TAP output runs in under 1 second.
- Availability, scalability: not applicable.
- Security: no auth change. Data classification: internal.
- Observability: the build log records the `record` result.

## Engineering Layer
- Stack: Node 22, Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- Parser: the pack runner format keeps its rules. TAP applies when the output holds a `# tests {n}` line. A finished TAP run counts as the totals line. A top-level failure matches `^not ok \d+ - (.+)$` with no indent. A name with a ` # ` directive keeps the part before it.
- New file `tests/baseline-failures.test.mjs` covers both formats.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 and F-002 in the brief.
- Out: backlog 0000008, 0000009, 0000010, and other runners.
- Deferred: nothing.

## Assumptions
- node:test prints top-level results with no indent. Impact if wrong: a subtest counts as a failure. The test covers a nested sample.

## Risks
- Two failing tests in different files share a name. Likelihood low, impact low. Mitigation: the baseline still lists the name once, and `check` treats both as inherited.

## Dependencies
- Upstream: none.
- Downstream: every later P0 and P3.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 05 DEC 2026 @ 11:56 PM UTC
