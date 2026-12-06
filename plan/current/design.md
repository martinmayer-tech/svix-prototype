# Design - 0000031-host-command-docs

## Feature
- Problem: ship names a PR command the host refuses, and the `merge-guard` message gives no route for a search.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds eleven runs.
- Feature ID: 0000031-host-command-docs
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the human, I see ship raise the PR at the first try, so that no run stalls on a refused command.
- User story US-002: As the human, I see the agent search and read without a hook block, so that no block breaks a log write.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.11.0 to 0.12.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: the `merge-guard` tripwire and its two allowed shapes stay as they are. Only the message text changes. Data classification: internal.
- Observability: the block message names the next step.

## Engineering Layer
- Stack: Markdown, Node.js, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- Ship rule `rm-ship-option1-commands`: the code block shows the push, then `gh api repos/{owner}/{repo}/pulls --input {file}`, then `gh pr create --base main` as the form for hosts that allow it.
- Ship rule `shp-pr-attribution-check`: "Before the PR create call".
- `merge-guard` message: adds "To search text, use the Grep tool. Run each read on its own, apart from any log write."
- `hook-enforcement.md` rule `ob-hook-merge-guard`: adds the same two sentences.
- Test: `ravintio-north-star/tests/host-commands.test.mjs`.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 and F-002 in the brief.
- Out: the tripwire, and the `park.mjs` code.
- Deferred: 0000033.

## Assumptions
- The agent reads the block message. Impact if wrong: the agent repeats a blocked shape.

## Risks
- A message edit changes what the hook blocks. Likelihood low, impact high. Mitigation: `tests/merge-guard.test.mjs` runs the full allow and block lists.

## Dependencies
- Upstream: none.
- Downstream: every later ship.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 04:27 AM UTC
