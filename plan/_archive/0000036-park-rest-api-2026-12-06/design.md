# Design - 0000036-park-rest-api

## Feature
- Problem: `park.mjs` calls `gh pr`, which the host refuses, and no test covers it. `build-log-phase.mjs init` crashes when the log folder is missing.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds fourteen runs.
- Feature ID: 0000036-park-rest-api
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I park a feature on a host that refuses `gh pr`. The chore PR still opens.
- User story US-002: As the agent, I start a run's log with one command. It works when `plan/current/` is missing.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.14.0 to 0.15.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: `--repo` must match `owner/repo` in letters, digits, dots, hyphens, and underscores. Every call passes an argument array and never a shell. Data classification: internal.
- Observability: the script prints the PR URL from the create response.

## Engineering Layer
- Stack: Node.js ES modules, Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- `park.mjs`: `park` and `finish-pr` require `--repo owner/repo`. The list call is `gh api repos/{repo}/pulls?head={owner}:{chore}&state=all`, and a non-empty array means a PR exists. The create call is `gh api -X POST -f title=... -f head=... -f base=main -f body=... repos/{repo}/pulls`, with the path last. It prints `html_url`.
- `RAVINTIO_GH` names another gh program for tests, as in `post-squash.mjs`.
- `tests/gh-fake.mjs` also logs each call's full argument list to `args.log`.
- Rule `resume-park` and the Park Command name the REST list form and `--repo`.
- `build-log-phase.mjs init` creates the log folder with `mkdirSync` and `recursive`.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 to F-003 in the brief.
- Out: the git-only park steps.
- Deferred: none.

## Assumptions
- The REST `head` filter takes `owner:branch`. Impact if wrong: park tries a second PR, and GitHub refuses it.

## Risks
- The new tests change git state outside a temp repo. Likelihood low, impact high. Mitigation: each test runs in its own temp repo with a local bare remote.

## Dependencies
- Upstream: 0000035 for `build-log-phase.mjs`.
- Downstream: the park command.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 05:36 AM UTC
