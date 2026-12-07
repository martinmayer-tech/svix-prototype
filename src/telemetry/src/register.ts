// Starts OpenTelemetry for a service. Load it first: `node --import @svix-prototype/telemetry/register`.
// The standard OTEL_* variables configure it (ADR-0004). OTEL_SDK_DISABLED=true turns it off.
import { register } from "node:module";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// With no OTEL_SERVICE_NAME, the service name comes from the package.json in the working directory.
if (!process.env.OTEL_SERVICE_NAME) {
  try {
    const name = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")).name as string;
    process.env.OTEL_SERVICE_NAME = name.replace(/^@[^/]+\//, "");
  } catch {
    // The SDK falls back to unknown_service.
  }
}

if (process.env.OTEL_SDK_DISABLED !== "true") {
  // The ESM hook lets instrumentations patch modules that load after this one.
  register("@opentelemetry/instrumentation/hook.mjs", import.meta.url);
  const { startTelemetry } = await import("./sdk.ts");
  startTelemetry();
}
