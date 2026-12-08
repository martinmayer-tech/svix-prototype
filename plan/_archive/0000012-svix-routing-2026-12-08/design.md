# Design - 0000012-svix-routing

## Feature
- Problem: the lab has no proof of how Svix routes messages to endpoints.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds eleven runs.
- Feature ID: 0000012-svix-routing
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As the agent, I explain Svix routing with proof.
- Expected behaviour: see AC-1 to AC-5 in the feature brief.
- Acceptance check: AC-1 to AC-5.
- Version: 0.12.0 to 0.13.0, a minor bump. `svix-lab` goes to 0.4.0.

## Architecture Layer
- Latency: the routing experiments run in under 30 s.
- Security:
  - Experiments send fake data only.
  - Each event type name carries a random suffix, and the test expunges it after.
- Observability: no change.

## Engineering Layer
- `routing.test.ts` holds E-040 to E-051:
  - E-040 event type name and description rules, and 409 on a duplicate.
  - E-041 `PATCH` and `PUT` on event types.
  - E-042 schemas do not gate payloads, and unknown types get 202.
  - E-043 endpoint `eventTypes` filters, with `filterTypes` echoed.
  - E-044 channel routing and channel limits.
  - E-045 the message endpoint list shows only routed endpoints.
  - E-046 message idempotency and `eventId`.
  - E-047 message list filters and `with_content`.
  - E-048 payload shape and retention limits.
  - E-049 content expunge on messages and attempts.
  - E-050 archive, unarchive, and expunge of event types.
  - E-051 the inline `application` on a message.
- A local `tempType(t)` helper makes a unique event type and expunges it after the test.
- `docs/knowledge/routing.md` and at least 10 quiz questions cite the experiments.

## Component Paths
- src/svix-lab/
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-005 in the brief.
- Out: message tags.
- Deferred: bulk expunge.

## Assumptions
- Svix does not validate payloads against a schema. Impact if wrong: E-042 shows the real rule.

## Risks
- Event types pile up in the shared org. Likelihood medium, impact low. Mitigation: each test expunges its types.
- A delivery check flakes on timing. Likelihood low, impact low. Mitigation: wait until an unfiltered control endpoint has every message before counting.

## Dependencies
- Upstream: 0000011 capture server and harness.
- Downstream: row 13 covers endpoint options.
- Approved dependencies: none new.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 11:59 PM UTC
