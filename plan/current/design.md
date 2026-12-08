# Design - 0000013-svix-endpoints

## Feature
- Problem: the lab has no proof of the endpoint options or the portal token.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds twelve runs.
- Feature ID: 0000013-svix-endpoints
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As the agent, I explain Svix endpoint options and portal access with proof.
- Expected behaviour: see AC-1 to AC-6 in the feature brief.
- Acceptance check: AC-1 to AC-6.
- Version: 0.13.0 to 0.14.0, a minor bump. `svix-lab` goes to 0.5.0.

## Architecture Layer
- Latency: the endpoint experiments run in under 30 s.
- Security:
  - Portal tokens stay in memory. Assertions compare statuses, claim names, and booleans.
  - Header values are fake.
- Observability: no change.

## Engineering Layer
- `endpoints.test.ts` holds E-052 to E-062:
  - E-052 endpoint create rules: uid, URL scheme, metadata, throttle, and version.
  - E-053 custom headers reach the receiver, and `GET` hides `Authorization`.
  - E-054 forbidden headers.
  - E-055 `PATCH` on headers adds and removes.
  - E-056 a disabled endpoint misses messages, with no backfill.
  - E-057 `throttleRate` does not space deliveries in the OSS server.
  - E-058 `PUT` and `PATCH` on an endpoint, and delete.
  - E-059 `send-example`.
  - E-060 the portal access answer and token claims.
  - E-061 the portal token scope.
  - E-062 logout answers 501.
- `docs/knowledge/endpoints.md` and at least 10 quiz questions cite the experiments.

## Component Paths
- src/svix-lab/
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-006 in the brief.
- Out: automatic disable after days of failure.
- Deferred: none.

## Assumptions
- The OSS server stores `throttleRate` but does not space deliveries. Impact if wrong: E-057 shows the spacing.

## Risks
- A portal token leaks into a log. Likelihood low, impact medium. Mitigation: assertions never print it.
- The throttle result changes under load. Likelihood low, impact low. Mitigation: the experiment checks a short burst only.

## Dependencies
- Upstream: 0000012 routing experiments and the capture server.
- Downstream: row 14 covers server settings.
- Approved dependencies: none new.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 08 DEC 2026 @ 12:25 AM UTC
