// Builds and starts the Node SDK with OTLP HTTP JSON exporters for all three signals.
import { NodeSDK } from "@opentelemetry/sdk-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { OTLPLogExporter } from "@opentelemetry/exporter-logs-otlp-http";
import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { BatchLogRecordProcessor } from "@opentelemetry/sdk-logs";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { PinoInstrumentation } from "@opentelemetry/instrumentation-pino";
import { KafkaJsInstrumentation } from "@opentelemetry/instrumentation-kafkajs";
import { FastifyOtelInstrumentation } from "@fastify/otel";

export function startTelemetry(): NodeSDK {
  const interval = Number(process.env.OTEL_METRIC_EXPORT_INTERVAL ?? 10_000);
  const sdk = new NodeSDK({
    traceExporter: new OTLPTraceExporter(),
    metricReaders: [new PeriodicExportingMetricReader({ exporter: new OTLPMetricExporter(), exportIntervalMillis: interval })],
    logRecordProcessors: [new BatchLogRecordProcessor({ exporter: new OTLPLogExporter() })],
    instrumentations: [
      new HttpInstrumentation(),
      new FastifyOtelInstrumentation({ registerOnInitialization: true }),
      new PinoInstrumentation(),
      new KafkaJsInstrumentation(),
    ],
  });
  sdk.start();
  const stop = () => { sdk.shutdown().finally(() => process.exit(0)); };
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
  return sdk;
}
