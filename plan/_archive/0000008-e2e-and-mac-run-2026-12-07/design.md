# Design - 0000008-e2e-and-mac-run

## Feature
- Problem: no single test proves the whole partner journey, and the Mac checks have no guide.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds seven runs.
- Feature ID: 0000008-e2e-and-mac-run
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As a partner, I register an endpoint in the portal and see my webhooks on my site.
- User story US-002: As the human, I know which checks to run on the Mac.
- Expected behaviour: see AC-1 to AC-5 in the feature brief.
- Acceptance check: AC-1 to AC-5.
- Version: 0.8.0 to 0.9.0, a minor bump.

## Architecture Layer
- Latency: the journey test ends in under 90 s.
- Security:
  - The test makes a random partner password, Basic credential, and run id.
  - The trace check reads the OpenObserve auth header from `.env.local` and never logs it.
  - Data classification: fake data only.
- Observability: the test proves the traces reach OpenObserve.

## Engineering Layer
- `tests/e2e/journey.spec.ts` starts `core-api`, the relay, and a portal with one random partner.
- The test signs in, adds a Basic endpoint for the product, customer, and order types, and reads the signing secret.
- It starts the receiver and the BFF with that secret, and opens the site.
- It drives `core-api` over HTTP: a category, a product, a customer, an order, then pay and ship.
- The site must show six webhooks and no category event.
- The portal endpoint page must show succeeded attempts.
- A helper `tests/e2e/traces.ts` searches OpenObserve with SQL for the service names seen since the test start.
- `docs/mac-run-guide.md` lists the Mac checks:
  - A Playwright MCP walk-through of the portal and the site.
  - A headed browser run.
  - The stack on Docker Desktop for Apple silicon.
  - The OpenObserve UI trace view.
  - A restart of the stack with data kept.
- ADR-0010 records the journey and the Mac split.

## Component Paths
- tests/
- docs/
- README.md
- product.yml
- plan/

## Scope
- In: F-001 to F-004 in the brief.
- Out: new product behaviour.
- Deferred: a one-command demo launcher for the Mac.

## Assumptions
- OpenObserve makes a trace searchable within 30 s. Impact if wrong: the test waits longer.

## Risks
- The trace search flakes while OpenObserve flushes. Likelihood medium, impact low. Mitigation: poll for up to 60 s.
- The journey test runs long in CI. Likelihood low, impact low. Mitigation: one journey, with the 90 s budget.
- The Mac guide drifts from the stack. Likelihood medium, impact medium. Mitigation: the guide names the npm scripts, not raw commands, where one exists.

## Dependencies
- Upstream: 0000005 portal, 0000006 BFF and site, 0000007 resources.
- Downstream: none. This row ends the roadmap.
- Approved dependencies: none new.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 10:00 PM UTC
