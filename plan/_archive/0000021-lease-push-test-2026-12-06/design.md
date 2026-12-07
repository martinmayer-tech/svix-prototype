# Design - 0000021-lease-push-test

## Feature
- Problem: the branch reset has two paths, and only the deleted-branch path ran live often on this host.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds seven runs.
- Feature ID: 0000021-lease-push-test
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I reset the session branch with one tested script, so that both push paths work on any host.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.7.0 to 0.8.0, a minor bump.

## Architecture Layer
- Latency: the test runs in under 5 seconds.
- Availability, scalability: not applicable.
- Security: the lease push names one branch and runs only when it exists. Data classification: internal.
- Observability: the script prints the path it took, `lease` or `upstream`.

## Engineering Layer
- Stack: Node 22, Git, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- Script: `node branch-reset.mjs <branch> [--remote origin] [--base main]`. It refuses a dirty tree with exit 2. It runs `git fetch --prune`, `git checkout -B`, and `git ls-remote --heads`. Then it pushes with `--force-with-lease` or with `-u`.
- Test: a temp bare repository serves as `origin`. One case keeps the branch, and one deletes it.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 in the brief.
- Out: the close-run wait, and backlog 0000018 and 0000019.
- Deferred: nothing.

## Assumptions
- The test host has `git`. Impact if wrong: the test fails at its first call.

## Risks
- The script pushes the wrong branch. Likelihood low, impact medium. Mitigation: the branch is an argument, and the test checks the remote ref.

## Dependencies
- Upstream: none.
- Downstream: every later squash.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 02:26 AM UTC
