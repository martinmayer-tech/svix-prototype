# Design - 0000029-ci-pack-tests

## Feature
- Problem: CI runs no tests, so a failing pack test can reach `main`.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds nine runs.
- Feature ID: 0000029-ci-pack-tests
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the human, I see CI fail when a pack test fails, so that no broken pack reaches `main`.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.9.0 to 0.10.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: the suite takes about 3 seconds.
- Security: the job has `contents: read`, checks out with `persist-credentials: false`, and adds no action. Data classification: internal.
- Observability: the job log shows the TAP summary.

## Engineering Layer
- Stack: GitHub Actions YAML, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- Job: `pack-tests`, guarded by `github.event_name == 'pull_request' && github.event.action != 'closed'`.
- Steps: the pinned checkout, then `node --version`, then `node --test ravintio-north-star/tests/*.test.mjs`. The shell expands the glob, so the step runs on Node 20 and later.
- Files: `ravintio-north-star/hooks/ravintio.yml` and `.github/workflows/ravintio.yml`, kept identical.
- Test: `ravintio-north-star/tests/ci-pack-tests.test.mjs`.

## Component Paths
- ravintio-north-star/
- .github/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 in the brief.
- Out: running a consumer product's `baselineCommand` in CI.
- Deferred: nothing.

## Assumptions
- The runner's Node runs `node --test` with a file list. Impact if wrong: the job fails on this PR, and P3 fixes it.

## Risks
- A test depends on the local machine and fails on the runner. Likelihood low, impact medium. Mitigation: the P0 probe passed with no git identity in a fresh clone.

## Dependencies
- Upstream: none.
- Downstream: every later PR.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 04:10 AM UTC
