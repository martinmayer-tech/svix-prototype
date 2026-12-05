# Design - 0000003-context-clear-wording

## Feature
- Problem: the context hygiene rules tell the agent to issue `/clear` or to compact. The agent can do neither. Asking the human instead would break the north-star loop's one-question rule.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds 0000001.
- Feature ID: 0000003-context-clear-wording
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the agent, I follow context rules I can act on, so that no run asks the human to clear context.
- Expected behaviour: at discovery start, after ship, and at a large phase end, the agent commits every artifact and continues. It never asks the human to clear context.
- Acceptance check: AC-1 to AC-3 in the feature brief.
- Version: 0.1.0 to 0.2.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable. Text change only.
- Security: no auth change. Data classification: internal, no regulated data.
- Observability: the build log records each bookend.

## Engineering Layer
- Stack: Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star`, the pipeline pack. Only orchestrator skill text and one test change.
- Data ownership: no data changes.
- New wording:
  - `orc-context-bookends`: the agent can't clear or compact its own context. Only the human or the host can. At discovery start and after ship, the agent commits every artifact, so a clear or a host compaction loses no state. It never asks the human to clear context and never waits for a clear.
  - `phase-context-clear`: at a phase end with a large context, the agent commits every artifact before the next phase.
  - Step 1 of the P0 start actions and the Pack Index row name the procedure "Context hygiene", not a clear.
- Setup copies the pack skills to `.claude/skills/`. The run refreshes that local copy after P2.

## Component Paths
- ravintio-north-star/
- plan/
- docs/
- product.yml
- .claude/

## Scope
- In: the four rule texts above, a pack test, records, and the version bump.
- Out: backlog 0000002, hooks, and every other pipeline behaviour.
- Deferred: nothing.

## Assumptions
- The host compacts context on its own - impact if wrong: a long run fills its context. The human can still clear between features, and resume detection recovers.

## Risks
- The new wording drifts from the `.claude/skills/` copy - likelihood low, impact low. Mitigation: refresh the copy and diff it in P3.

## Dependencies
- Upstream: none.
- Downstream: every later run in this repo.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 05 DEC 2026 @ 10:15 PM UTC
