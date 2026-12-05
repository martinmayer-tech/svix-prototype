# Design - 0000012-deleted-branch-reset

## Feature
- Problem: after each squash, the CI cleanup job deletes the session branch. The loop's lease push then fails, and an early push can race the job.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds three runs.
- Feature ID: 0000012-deleted-branch-reset
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I reset the session branch after each squash, so that the loop goes on with no stop.
- Expected behaviour: Step 5 waits for the PR's close run to end, for up to 5 minutes. It fetches with `--prune` and resets the local branch to `origin/main`. If `git ls-remote --heads` finds the branch, the agent pushes with `--force-with-lease`. Otherwise it pushes with `-u` and no force.
- Acceptance check: AC-1 to AC-3 in the feature brief.
- Version: 0.3.0 to 0.4.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: no auth change. The force push stays limited to the session branch, and a plain push replaces it when the branch is gone. Data classification: internal.
- Observability: the post-merge commit and the build log record the reset case.

## Engineering Layer
- Stack: Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- The wait reads the runs list for the PR head with the REST runs call. The close run is the latest run on that head.
- ADR-0008 gains a `## Revision` section. Its original text stays.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 in the brief.
- Out: the CI cleanup job and the other review entries.
- Deferred: nothing.

## Assumptions
- The close run shows in the runs list within a minute of the squash. Impact if wrong: the wait ends at 5 minutes. The remote check still picks the right push.

## Risks
- The agent pushes before the cleanup job ends, and the job deletes the new push - likelihood low after this change, impact medium. Mitigation: the wait on the close run, and a second `git ls-remote` before the next PR.

## Dependencies
- Upstream: GitHub REST API, GitHub Actions.
- Downstream: every later loop step.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 05 DEC 2026 @ 11:52 PM UTC
