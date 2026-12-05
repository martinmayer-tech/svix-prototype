# Design - 0000011-ship-step-order

## Feature
- Problem: ship archives the design before it sets the version, so `gate-write` blocks the version write. Ship also writes records after the PR exists, and one of them names a refused command and an impossible order.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds two runs.
- Feature ID: 0000011-ship-step-order
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I set the version before the archive, so that ship needs no workaround.
- User story US-002: As the agent, I write post-PR records after the merge, so that CI runs once per PR.
- Expected behaviour: ship runs changelog, skips, build-log summary, version, archive, assessment, tag, sentinels, PR, then CI and the merge. The north-star skill's post-merge commit adds the CI marker and the changelog PR link.
- Acceptance check: AC-1 to AC-3 in the feature brief.
- Version: 0.2.0 to 0.3.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: no auth change. Data classification: internal.
- Observability: the governance report says `not measured` instead of `0` when no CI marker exists.

## Engineering Layer
- Stack: Markdown, Node 22, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- Step numbers: Step 4 becomes Version bump, Step 5 Archive, Step 6 Build assessment. Steps 7 to 10 keep their numbers, so `orchestrator-run-speed.md` needs no change.
- Fast batch: ship keeps no fast batch. The version step now runs before the archive, so only the assessment remains after it.
- CI marker: the REST call `gh api repos/{owner}/{repo}/actions/runs?head_sha={sha}` gives `run_started_at` and `updated_at`.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 and F-002 in the brief.
- Out: backlog 0000002 and the other review entries.
- Deferred: nothing.

## Assumptions
- The REST runs call returns both times - impact if wrong: no marker, and the report reads `not measured`.

## Risks
- A later reference still names the old step numbers - likelihood medium, impact low. Mitigation: a grep for "Step 4", "Step 5", and "Step 6" across the pack in P3.

## Dependencies
- Upstream: GitHub REST API.
- Downstream: every later ship.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 05 DEC 2026 @ 11:45 PM UTC
