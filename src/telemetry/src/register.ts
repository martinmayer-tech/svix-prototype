// Starts OpenTelemetry for a service. Load it first: `node --import @svix-prototype/telemetry/register`.
// The standard OTEL_* variables configure it (ADR-0004). OTEL_SDK_DISABLED=true turns it off.
import { register } from "node:module";

if (process.env.OTEL_SDK_DISABLED !== "true") {
  // The ESM hook lets instrumentations patch modules that load after this one.
  register("@opentelemetry/instrumentation/hook.mjs", import.meta.url);
  const { startTelemetry } = await import("./sdk.ts");
  startTelemetry();
}
