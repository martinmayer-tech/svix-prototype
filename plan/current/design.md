# Design - 0000013-svix-endpoints rework 1

## Feature
- Problem: PR 42 fails CI on order assertions within one second and on parallel stack test files.
- Adoption mode: standard iterative.
- Feature ID: 0000013-svix-endpoints
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- Expected behaviour: the lab and stack suites pass whatever the KSUID order within one second.
- Acceptance check: the lab suite and `test:stack` pass locally, and PR 42 CI passes.
- Version: no bump. The fix ships in 0.14.0 with row 13.

## Architecture Layer
- No change.

## Engineering Layer
- E-047 compares each list with the order of the message ids, newest id first.
- E-036 compares the attempts as a set and checks the order against the attempt ids.
- `test:stack` runs its files one at a time with `--test-concurrency=1`.
- `routing.md` and `delivery.md` state that lists sort by id, and that same-second order is random.

## Component Paths
- src/svix-lab/
- package.json
- plan/
- docs/

## Scope
- In: E-047, E-036, the `test:stack` script, and the two knowledge files.
- Out: the relay 409 on a concurrent event type upsert. It goes to the backlog.
- Deferred: an awaited service stop in `tests/stack/stack.ts`. It goes to the next roadmap row.

## Assumptions
- One file at a time removes the Kafka group race. Impact if wrong: attempt 4 fails the stack job again.

## Risks
- A fourth flaky check could exist. Mitigation: the lab suite runs three times locally.

## Dependencies
- The local Svix stack from `npm run stack:up`.

## Active Skills
- ravintio-orchestrator

## Skill Map
- none

## Repo Instructions
- none

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 08 DEC 2026 @ 05:46 AM UTC. The human chose this rework.
