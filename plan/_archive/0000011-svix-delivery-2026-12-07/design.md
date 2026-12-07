# Design - 0000011-svix-delivery

## Feature
- Problem: the lab has no proof of how Svix delivers and retries.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds ten runs.
- Feature ID: 0000011-svix-delivery
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As the agent, I explain Svix delivery outcomes and retries with proof.
- Expected behaviour: see AC-1 to AC-6 in the feature brief.
- Acceptance check: AC-1 to AC-6.
- Version: 0.11.0 to 0.12.0, a minor bump. `svix-lab` goes to 0.3.0.

## Architecture Layer
- Latency: the delivery experiments run in under 90 s.
- Security:
  - The capture server listens on a random port for one test only.
  - Data classification: fake data only.
- Observability: no change.

## Engineering Layer
- `capture(t, plan)` takes a status number or a function of the request index. The function returns a status or `{ status, delayMs, location }`. Closing the server also closes open sockets.
- `delivery.test.ts` holds E-029 to E-039:
  - E-029 any 2xx is a success.
  - E-030 4xx and 5xx fail and get retries.
  - E-031 Svix does not follow redirects.
  - E-032 the first retry comes about 5 s after a failure, and the next one 5 min after that.
  - E-033 a success ends retries.
  - E-034 the 30 s timeout.
  - E-035 the attempt record fields.
  - E-036 resend.
  - E-037 recover.
  - E-038 per-endpoint status and stats.
  - E-039 the message record fields.
- `docs/knowledge/delivery.md` and at least 10 quiz questions cite the experiments.

## Component Paths
- src/svix-lab/
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-006 in the brief.
- Out: a custom retry schedule.
- Deferred: the schedule past 5 min.

## Assumptions
- The default schedule starts at 5 s, then 5 min. Impact if wrong: the timing experiment shows the real values.

## Risks
- Retry timing jitters and a test flakes. Likelihood medium, impact low. Mitigation: windows of 3 to 10 s and 4 to 6 min.
- The timeout test slows CI. Likelihood high, impact low. Mitigation: one 30 s test only.
- Retries outlive a test. Likelihood medium, impact low. Mitigation: deleting the app stops them.

## Dependencies
- Upstream: 0000010 capture server.
- Downstream: row 14 sets a custom schedule.
- Approved dependencies: none new.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 11:38 PM UTC
