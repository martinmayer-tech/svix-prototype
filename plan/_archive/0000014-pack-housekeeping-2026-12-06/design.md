# Design - 0000014-pack-housekeeping

## Feature
- Problem: the P0 gate names a missing folder, the PR guard gives no safe create form, and two run files lack ignore rules.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds five runs.
- Feature ID: 0000014-pack-housekeeping
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I keep `.claude/` in step with each pack edit, so that hooks and skills run the new text.
- User story US-002: As the agent, I raise a PR with no guard block, so that ship needs no retry.
- User story US-003: As the agent, I see no run file as untracked, so that a broad `git add` stays safe.
- Expected behaviour: see AC-1 to AC-5 in the feature brief.
- Acceptance check: AC-1 to AC-5.
- Version: 0.5.0 to 0.6.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: the guard keeps its match. Only its message changes. Data classification: internal.
- Observability: P3 logs the tree diff result.

## Engineering Layer
- Stack: Node 22, Bash, PowerShell, Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- Copy step: after a pack edit under `skills/` or `hooks/enforcement/`, copy each changed file to the same path under `.claude/`.
- Tree check: `diff -rq` on both pairs lists nothing but `.ravintio-manifest`.
- Ignore lists: `setup.sh` and `setup.ps1` share one required list. Both gain the two lines.

## Component Paths
- ravintio-north-star/
- .claude/
- .gitignore
- plan/
- docs/
- product.yml

## Scope
- In: F-001 to F-003 in the brief, and the repo `.gitignore`.
- Out: upstream `src/` support in scripts, and a wider guard rule.
- Deferred: nothing.

## Assumptions
- `.claude/` stays gitignored. Impact if wrong: the copy step stages hook copies. The tree check still holds.

## Risks
- A future pack edit skips the copy step. Likelihood medium, impact low. Mitigation: the P3 tree diff finds the drift.

## Dependencies
- Upstream: none.
- Downstream: every later run that edits the pack.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 12:05 AM UTC
