# Svix Prototype

This repo holds a Svix prototype that the RAVINTIO North Star pack builds. The human writes the goal in `plan/north-star.md`. The agent plans a roadmap in `plan/roadmap.md`, then builds, validates, and merges each feature.

- Pack: [ravintio-north-star/](ravintio-north-star/README.md), a tooling dependency. Its source lives in [RAVINTIO/north-star](https://github.com/RAVINTIO/north-star).
- Architecture: [docs/architecture-overview.md](docs/architecture-overview.md)
- Decisions: [docs/decisions-index.md](docs/decisions-index.md)

## Run the local stack

1. Run `npm ci`.
2. Run `npm run stack:up`. It writes a git-ignored `.env.local` with random secrets, then starts OpenObserve, Kafka, Svix, and a Collector.
3. Run `npm test` for the system API tests.
4. Run `npm run test:stack` for the whole event path, from the API to partner receivers.
5. Run `npm run test:e2e` to drive the partner portal in Chromium against the stack.

See the [telemetry usage guide](src/telemetry/docs/usage.md), the [event catalogue](src/core-api/docs/events.md), the [relay operations guide](src/event-relay/docs/operations.md), the [partner receiver guide](src/partner-receiver/docs/receiver-guide.md), and the [partner portal guide](src/partner-portal/docs/portal-guide.md).
