# Design - 0000002-observability

## Feature
- Problem: the prototype has no shared observability backend, and `core-api` sends no telemetry.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds one run.
- Feature ID: 0000002-observability
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As an operator, I see each request of each service in one local backend. I then follow a webhook from API call to delivery.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.2.0 to 0.3.0, a minor bump.

## Architecture Layer
- Latency: telemetry export runs in batches off the request path.
- Security: `stack-env.mjs` makes a random password and writes it to `.env.local`, mode 600, which git ignores. No script prints it. The backend binds to `127.0.0.1`. Data classification: fake data only.
- Observability: this feature is the observability layer.

## Engineering Layer
- Backend: OpenObserve in Docker, through `deploy/compose.yaml`. It listens on `127.0.0.1:5080` and keeps data on a named volume.
- `scripts/stack-env.mjs`:
  - Writes `.env.local` if it is missing, with `ZO_ROOT_USER_EMAIL`, `ZO_ROOT_USER_PASSWORD`, and the OTLP settings.
  - Sets `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_HEADERS` with a Basic auth header.
  - Never prints a password.
- Root scripts: `npm run stack:up` and `npm run stack:down` run the Compose file with `.env.local`.
- `src/telemetry`, package `@svix-prototype/telemetry`:
  - `register.ts` registers the ESM loader hook and starts the Node SDK.
  - Exporters: OTLP HTTP with JSON for traces, metrics, and logs. The standard `OTEL_*` variables configure them.
  - Instrumentations: HTTP, `@fastify/otel` for route spans, and Pino for log records.
  - `OTEL_SDK_DISABLED=true` turns it off, and a missing endpoint makes no network calls.
- `core-api` starts with `node --import @svix-prototype/telemetry/register src/server.ts`. It counts created products in a metric.
- Tests: a fake OTLP receiver in the test starts `core-api` as a child process. The test then reads the spans, logs, and metrics it receives.

## Component Paths
- src/telemetry/
- src/core-api/
- deploy/
- scripts/
- package.json
- package-lock.json
- tsconfig.json
- .gitignore
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-004 in the brief.
- Out: context across Kafka and Svix.
- Deferred: dashboards and alerts.

## Assumptions
- The standard `OTEL_*` variables configure the exporters. Impact if wrong: the package reads its own variables.

## Risks
- The password leaks into git or a log. Likelihood low, impact medium. Mitigation: `.gitignore`, mode 600, and a test that the script prints no password.
- The ESM loader hook misses Fastify. Likelihood medium, impact medium. Mitigation: `@fastify/otel` registers as a plugin, and a test checks the route span.

## Dependencies
- Upstream: 0000001 for `core-api`.
- Downstream: every later service.
- Approved dependencies: the `@opentelemetry/*` SDK packages, `@fastify/otel`, and the `openobserve/openobserve` image.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 08:06 PM UTC
