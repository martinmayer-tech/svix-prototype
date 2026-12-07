# Telemetry usage

The `@svix-prototype/telemetry` package starts OpenTelemetry for a Node service. Every service loads it first.

## Start a service with telemetry

```sh
node --import @svix-prototype/telemetry/register src/server.ts
```

## Settings

The standard OpenTelemetry variables configure the package.

| Variable | Meaning | Default |
|----------|---------|---------|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | Base URL of the OTLP HTTP receiver | `http://localhost:4318` |
| `OTEL_EXPORTER_OTLP_HEADERS` | Headers for each export, such as the Basic auth header | none |
| `OTEL_SERVICE_NAME` | The service name on every signal | the `package.json` name in the working directory, without the scope |
| `OTEL_METRIC_EXPORT_INTERVAL` | Milliseconds between metric exports | `10000` |
| `OTEL_SDK_DISABLED` | `true` turns the package off | `false` |

## Local backend

1. Run `npm run stack:up` from the repo root. It writes `.env.local` with a random login, then starts the stack with OpenObserve on `127.0.0.1:5080`.
2. Load `.env.local` into the service's environment. It holds the endpoint and the auth header.
3. Open `http://127.0.0.1:5080` and sign in with the login from `.env.local`.
4. Run `npm run stack:down` to stop the stack. The data stays on the `openobserve-data` volume.

## Signals

- Traces: an HTTP server span per request, plus Fastify route and handler spans. Kafka produce and consume spans share the trace through the `traceparent` header.
- Logs: each Pino log record, with the trace id of the active span.
- Metrics: HTTP request durations, plus each service's own counters.

## Tests

Import `startReceiver` from `@svix-prototype/telemetry/testing`. It starts a fake OTLP receiver and stores each body by signal. Point `OTEL_EXPORTER_OTLP_ENDPOINT` at its `endpoint`.

## Svix traces

Svix sends OTLP gRPC with no auth header. The `otel-collector` service in `deploy/compose.yaml` takes them and forwards them to OpenObserve with the Basic auth header from `.env.local`.
