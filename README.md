# Svix Prototype

This repo holds a Svix prototype that the RAVINTIO North Star pack builds. The human writes the goal in `plan/north-star.md`. The agent plans a roadmap in `plan/roadmap.md`, then builds, validates, and merges each feature.

- Pack: [ravintio-north-star/](ravintio-north-star/README.md), a tooling dependency. Its source lives in [RAVINTIO/north-star](https://github.com/RAVINTIO/north-star).
- Architecture: [docs/architecture-overview.md](docs/architecture-overview.md)
- Decisions: [docs/decisions-index.md](docs/decisions-index.md)

## Run the local stack

1. Run `npm ci`.
2. Run `npm run stack:up`. It writes a git-ignored `.env.local` with random secrets, then starts OpenObserve, Kafka, Svix, and a Collector.
3. Run `npm test` for the system API tests.
4. Run `npm run test:stack` for the whole event path, from the API to partner receivers, for product and order events.
5. Run `npm run test:e2e` to drive the partner portal, two partner sites, and the whole partner journey in Chromium against the stack.
6. Run `npm run test:lab` to prove each Svix fact in the knowledge base against the live server.
7. Run the local checks in the [Mac run guide](docs/mac-run-guide.md). They cover what the cloud run could not prove.

## Guides

- [Telemetry usage guide](src/telemetry/docs/usage.md)
- [Event catalogue](src/core-api/docs/events.md)
- [Relay operations guide](src/event-relay/docs/operations.md)
- [Partner receiver guide](src/partner-receiver/docs/receiver-guide.md)
- [Partner portal guide](src/partner-portal/docs/portal-guide.md)
- [Partner BFF guide](src/partner-bff/docs/bff-guide.md)
- [Partner site guide](src/partner-site/docs/site-guide.md)
- [Mac run guide](docs/mac-run-guide.md)
- [Svix lab guide](src/svix-lab/docs/lab-guide.md)
- [Svix knowledge base](src/svix-lab/docs/knowledge/README.md)
