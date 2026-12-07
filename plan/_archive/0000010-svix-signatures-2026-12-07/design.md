# Design - 0000010-svix-signatures

## Feature
- Problem: the lab has no proof of how Svix signs webhooks.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds nine runs.
- Feature ID: 0000010-svix-signatures
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As the agent, I explain each part of Svix signing with proof.
- Expected behaviour: see AC-1 to AC-6 in the feature brief.
- Acceptance check: AC-1 to AC-6.
- Version: 0.10.0 to 0.11.0, a minor bump. `svix-lab` goes to 0.2.0.

## Architecture Layer
- Latency: the experiments run in under 60 s.
- Security:
  - Secrets and keys stay in memory. No experiment prints one.
  - The capture server listens on a random port for the test only.
  - Data classification: fake data only.
- Observability: no change.

## Engineering Layer
- `capture(t, status?)` in the harness starts an HTTP server on `0.0.0.0` and a random port. It records each request's headers and raw body. It returns the URL that Svix reaches through `host.docker.internal`, and `waitFor(n)`.
- `eventType(name)` in the harness creates an event type if it is missing.
- `signatures.test.ts` holds E-019 to E-028:
  - E-019 headers and body form.
  - E-020 the HMAC by hand.
  - E-021 the default secret.
  - E-022 custom secret sizes.
  - E-023 rotation with two and three signatures.
  - E-024 rotation to a chosen key.
  - E-025 asymmetric keys and Ed25519.
  - E-026 the SDK verifies `v1` and not `v1a`.
  - E-027 the SDK's 300 s tolerance and tamper check.
  - E-028 the SDK reads `webhook-*` header names.
- `svix-lab` declares the `svix` package it imports.
- `docs/knowledge/signatures.md` and at least 10 quiz questions cite the experiments.

## Component Paths
- src/svix-lab/
- package-lock.json
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-007 in the brief.
- Out: retries and delivery states.
- Deferred: checks in other languages.

## Assumptions
- Svix reaches the host through `host.docker.internal`. Impact if wrong: the capture tests fail and name the cause.

## Risks
- A delivery arrives late and a test times out. Likelihood low, impact low. Mitigation: `waitFor` polls for up to 15 s.
- A secret leaks into a test failure message. Likelihood low, impact medium. Mitigation: assertions compare booleans, not secrets.
- The CLI call hangs. Likelihood low, impact low. Mitigation: a 30 s limit on `svixCli`.

## Dependencies
- Upstream: 0000009 lab.
- Downstream: rows 11 to 16.
- Approved dependencies: `svix`, already in the repo.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 11:26 PM UTC
