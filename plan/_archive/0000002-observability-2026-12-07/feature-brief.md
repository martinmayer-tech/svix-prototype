# Feature Brief - Observability

## Business Goal

Every service in the prototype must report to one OpenTelemetry backend that installs locally with little effort. This slice sets up that backend and connects `core-api` to it.

## Features

- F-001: a Compose file under `deploy/` runs OpenObserve on port 5080.
- F-002: `scripts/stack-env.mjs` writes a random local login to a git-ignored `.env.local`, so no password lands in git.
- F-003: a shared `src/telemetry` package starts the OpenTelemetry SDK. It sends traces, metrics, and logs over OTLP HTTP.
- F-004: `core-api` starts with the package, so each request makes a span, a log record, and a metric point.

## Waves

One wave.

## Target Architecture

### Components

- `telemetry`: a library that each service loads at start.
- `core-api`: loads `telemetry`.

### Data Ownership

- OpenObserve owns the telemetry data, on a local volume.

### Integration Points

- OTLP over HTTP with JSON, from each service to OpenObserve.

## Stack

OpenTelemetry JS SDK, OTLP HTTP exporters, OpenObserve, Docker Compose.

## Scope Boundaries

### In Scope

- The backend, the login script, the package, and `core-api` wiring.

### Out of Scope

- Trace context across Kafka and Svix. That comes with 0000003.

### Deferred

- Dashboards and alerts.

## Non-Functional Requirements

- The backend uses under 512 MiB of memory at rest.
- A service with no backend still starts, and drops its telemetry.

## Constraints and Assumptions

### Constraints

- No password in git or in a log.

### Assumptions

- The standard `OTEL_*` variables configure the SDK. If wrong, the package reads its own variables.

## Scenario Paths

1. Happy path: the stack runs, `core-api` runs, and a request shows up as a trace, a log, and a metric.
2. First-run path: `stack-env.mjs` writes `.env.local` once, and later runs reuse it.
3. Error path: the backend is down, and `core-api` serves requests as normal.
4. Cross-session continuity: OpenObserve keeps its data on a named volume.

## Acceptance Criteria

- AC-1: `deploy/compose.yaml` runs OpenObserve with the login from `.env.local`, and `.env.local` stays out of git.
- AC-2: `src/telemetry` exports traces, metrics, and logs over OTLP HTTP with the service name.
- AC-3: a request to `core-api` produces a server span with the route, a log record with the trace id, and an HTTP metric.
- AC-4: live, a `core-api` trace appears in OpenObserve.
