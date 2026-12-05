// The Langfuse v4 client behind index.mjs (0000643 ADR-0377). It is the only module that imports packages.
//
// Traces go over OpenTelemetry to /api/public/otel/v1/traces, and scores go to /api/public/scores.
// The Langfuse SDK logs a failed upload and drops it. This module records each export result and
// each experiment failure itself, so that index.mjs can fail the run.

import { LangfuseClient } from '@langfuse/client';
import { LangfuseSpanProcessor } from '@langfuse/otel';
import { propagateAttributes } from '@langfuse/tracing';
import { diag, DiagLogLevel } from '@opentelemetry/api';
import { ExportResultCode } from '@opentelemetry/core';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';

const TIMEOUT_MS = 30_000;
const PARTIAL_SUCCESS = 'Received Partial Success response';

// An OTLP error holds the HTTP status in code and the server body in data.
function describe(error) {
  return [error?.code && `HTTP ${error.code}`, error?.message, error?.data].filter(Boolean).join(' ') || 'unknown error';
}

// The exporter reports rejected spans of an accepted request through the OpenTelemetry diagnostics only.
function watchPartialSuccess(failures) {
  const ignore = () => {};
  const warn = (message, detail) => {
    if (!String(message).startsWith(PARTIAL_SUCCESS)) return;
    let partial = {};
    try {
      partial = JSON.parse(detail);
    } catch {
      partial = { rejectedSpans: 1, errorMessage: String(detail) };
    }
    if (Number(partial.rejectedSpans) > 0) {
      failures.push(`Langfuse rejected ${partial.rejectedSpans} spans: ${partial.errorMessage || 'no message'}`);
    }
  };
  diag.setLogger({ error: ignore, warn, info: ignore, debug: ignore, verbose: ignore }, { logLevel: DiagLogLevel.WARN, suppressOverrideMessage: true });
}

export function createClient({ publicKey, secretKey, baseUrl }) {
  const failures = [];
  let sent = 0;
  let recorded = 0;
  watchPartialSuccess(failures);
  const otlp = new OTLPTraceExporter({
    url: `${baseUrl}/api/public/otel/v1/traces`,
    headers: {
      Authorization: `Basic ${Buffer.from(`${publicKey}:${secretKey}`).toString('base64')}`,
      'x-langfuse-ingestion-version': '4',
    },
    timeoutMillis: TIMEOUT_MS,
  });
  const exporter = {
    export(spans, done) {
      otlp.export(spans, (result) => {
        if (result.code === ExportResultCode.SUCCESS) sent += spans.length;
        else failures.push(`The trace upload failed: ${describe(result.error)}`);
        done(result);
      });
    },
    forceFlush: () => otlp.forceFlush(),
    shutdown: () => otlp.shutdown(),
  };
  const processor = new LangfuseSpanProcessor({ publicKey, secretKey, baseUrl, exporter, mediaUploadEnabled: false });
  const provider = new NodeTracerProvider({ spanProcessors: [processor] });
  provider.register();
  const langfuse = new LangfuseClient({ publicKey, secretKey, baseUrl });
  let project = null;

  return {
    createDataset: (name) => langfuse.api.datasets.create({ name }),
    createDatasetItem: (item) => langfuse.api.datasetItems.create(item),

    // One experiment item makes one trace. The task returns the result that the runner already holds.
    async recordItem({ runName, item, name, tags, metadata, output }) {
      // The experiment ID derives from the project. Without it, each brief would start its own experiment.
      project ??= await langfuse.getProjectId();
      const result = await propagateAttributes({ traceName: name, tags, metadata }, () =>
        langfuse.experiment.run({ name: item.datasetName || runName, runName, data: [item], task: async () => output }));
      const traceId = result.itemResults[0]?.traceId;
      if (!traceId) throw new Error(`The Langfuse SDK recorded no trace for ${name}.`);
      recorded += 1;
      return { traceId };
    },

    async flushTraces() {
      try {
        await provider.forceFlush();
      } catch (error) {
        if (failures.length === 0) failures.push(`The trace upload failed: ${describe(error)}`);
      }
      if (failures.length === 0 && sent < recorded) failures.push(`Only ${sent} of ${recorded} traces left the process.`);
      if (failures.length > 0) throw new Error([...new Set(failures)].join('; '));
    },

    // The server answers 207 for a partly rejected batch. A retry would send the accepted scores again.
    createScores: (scores) => langfuse.api.scores.create(scores, { maxRetries: 0 }),

    async shutdown() {
      await provider.shutdown().catch(() => {});
      await langfuse.shutdown().catch(() => {});
    },
  };
}
