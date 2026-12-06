# Design - 0000042-park-dry-run

## Feature
- Problem: no run has checked the park create call against GitHub, because a live park raises a real PR.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds seventeen runs.
- Feature ID: 0000042-park-dry-run
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I run park with `--dry-run` and see each call it would make. I then park with no surprise.
- Expected behaviour: see AC-1 to AC-3 in the feature brief.
- Acceptance check: AC-1 to AC-3.
- Version: 0.17.0 to 0.18.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: the dry run makes one GET and no write. It keeps every existing check. Data classification: internal.
- Observability: each planned step prints on one line that starts `dry run:`.

## Engineering Layer
- Stack: Node.js ES modules, Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- `park.mjs` reads `--dry-run` as a flag with no value.
- `park --dry-run` runs every park check, then prints the feature-branch push.
- `finish-pr --dry-run` runs the live list call:
  - If a PR exists, it prints the skip.
  - Otherwise it reads the remote chore branch with `git ls-remote`, not a fetch.
  - It prints the base, the entry path, the commit message, the push refspec, and the create call with its fields.
- The dry run stays on the feature branch and writes nothing.
- The Park Command tells the agent to run the dry run first.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 and F-002 in the brief.
- Out: a dry run for `resume` and `discard`.
- Deferred: none.

## Assumptions
- `git ls-remote` reads the remote chore branch with no fetch. Impact if wrong: the base line reads `origin/main`.

## Risks
- A dry run path writes by mistake. Likelihood low, impact medium. Mitigation: the test compares refs, branch, tree, and remote before and after.

## Dependencies
- Upstream: 0000036 for the REST calls.
- Downstream: every later park.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 09:45 AM UTC
