# Design - 0000040-archive-log-check

## Feature
- Problem: every archived log fails `build-log-check.mjs` on `main`, because checks 10 and 13 read branch history that the squash removes.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds fifteen runs.
- Feature ID: 0000040-archive-log-check
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I run the log check on any archived log. A clean result then means the log is sound.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.15.0 to 0.16.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: no change. Data classification: internal.
- Observability: the output names the skipped checks.

## Engineering Layer
- Stack: Node.js ES modules, Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- `build-log-check.mjs`: a line `- Merged: PR #n (time)` marks the log as merged. Checks 10 and 13 then skip, and the output adds `checks 10 and 13 skipped: the log holds a Merged: line`. Every other check runs.
- Test: run the check on every `plan/_archive/*/build-log.md`. Each must exit 0.
- Workflow review check 3 runs `build-log-check.mjs` on each archived log.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 to F-003 in the brief.
- Out: the other checks.
- Deferred: none.

## Assumptions
- Each feature writes `Merged:` only after its squash. Impact if wrong: checks 10 and 13 skip too early on that log.

## Risks
- The skip hides a real early `Complete` on a merged log. Likelihood low, impact low. Mitigation: ship runs the check before the squash, with every check on.

## Dependencies
- Upstream: none.
- Downstream: the workflow review.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 09:30 AM UTC
