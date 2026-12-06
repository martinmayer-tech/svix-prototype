# Design - 0000030-post-squash-script

## Feature
- Problem: the CI wait and the post-squash records have no pack script.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds ten runs.
- Feature ID: 0000030-post-squash-script
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the human, I see each run wait for CI the same way, so that no squash goes ahead early.
- User story US-002: As the human, I see post-squash records at the squash time, so that the metrics match GitHub.
- Expected behaviour: see AC-1 to AC-5 in the feature brief.
- Acceptance check: AC-1 to AC-5.
- Version: 0.10.0 to 0.11.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: the waits poll every 6 seconds by default.
- Security: the scripts pass arguments to `gh` as an array, never through a shell. They check the PR number, the commit, the repo, and the feature id by pattern. Data classification: internal.
- Observability: each script prints one line per result.

## Engineering Layer
- Stack: Node.js ES modules, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- `scripts/ci-wait.mjs <checks|close> <sha> --repo <owner/repo> [--timeout-min N] [--interval-s N]`.
  - `checks` waits while a check run is `queued` or `in_progress`. Exit 0 when all pass or skip, 1 when one fails, 3 when no run starts in time.
  - `close` waits until the head has two runs or more and none is open. Exit 0, or 3 on time-out.
- `scripts/post-squash.mjs <feature-id> <pr> <sha> --repo <owner/repo>`.
  - Reads the PR `closed_at` and the head runs first. Then it writes the roadmap row, the change-log line, the CI marker, the `Merged:` marker, the changelog PR link, and calls `build-log-close.mjs`.
  - Exit 2 with no write on a bad input, a missing archive or changelog, a row that is not `active`, or a failed read.
- Test seam: the `RAVINTIO_GH` environment variable names the `gh` program. Tests point it at a fake that prints fixture JSON.
- North-star Step 5 items 1, 6, and 8 call the scripts.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 and F-002 in the brief.
- Out: the squash command.
- Deferred: nothing.

## Assumptions
- `gh api` returns `closed_at` and the head runs. Impact if wrong: the script exits 2 and writes nothing.

## Risks
- A partial write leaves the records half done. Likelihood low, impact medium. Mitigation: the script reads all inputs first and checks each file before the first write.

## Dependencies
- Upstream: `build-log-close.mjs`.
- Downstream: every later ship.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 04:18 AM UTC
