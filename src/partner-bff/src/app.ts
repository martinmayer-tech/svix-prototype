// Builds one partner's BFF (0000006, ADR-0008). It reads the partner's receiver and stores nothing.
import Fastify from "fastify";
import { metrics } from "@opentelemetry/api";
import { getJson, UpstreamError } from "./upstream.ts";
import { summarise, summary, type StoredWebhook } from "./feed.ts";
import { buildMirror, syncState } from "./mirror.ts";

export interface BffConfig {
  partnerId: string;
  partnerName: string;
  receiverUrl: string;
  // Optional. Without it, each mirrored product has the sync state `unknown`.
  coreApiUrl?: string;
  // The limit for each upstream call. The default is 2000 ms.
  timeoutMs?: number;
}

const upstreamErrors = metrics.getMeter("partner-bff").createCounter("bff.upstream.errors", {
  description: "Upstream calls from the BFF that failed, by upstream.",
});

export async function buildApp(config: BffConfig, opts: { logger?: boolean } = {}) {
  const app = Fastify({ logger: opts.logger ?? false });
  const timeoutMs = config.timeoutMs ?? 2000;
  const receiverUrl = config.receiverUrl.replace(/\/$/, "");

  // Reads every stored webhook. Any failure becomes an UpstreamError for the receiver.
  const webhooks = async (): Promise<StoredWebhook[]> => {
    const res = await getJson("receiver", `${receiverUrl}/v1/webhooks`, timeoutMs);
    if (res.status !== 200 || !Array.isArray(res.body?.items)) throw new UpstreamError("receiver", `receiver answered ${res.status}`, res.status);
    return res.body.items;
  };

  app.setErrorHandler((err, req, reply) => {
    if (err instanceof UpstreamError) {
      upstreamErrors.add(1, { upstream: err.upstream });
      req.log.warn({ upstream: err.upstream, err: err.message }, "upstream call failed");
      return reply.code(502).type("application/problem+json").send({
        type: "about:blank", title: "Bad Gateway", status: 502, detail: `The ${err.upstream} did not answer. Try again in a moment.`,
      });
    }
    req.log.error({ err }, "bff error");
    return reply.code(500).type("application/problem+json").send({ type: "about:blank", title: "Internal Server Error", status: 500 });
  });

  app.get("/health", async () => ({ status: "ok" }));
  app.get("/api/partner", async () => ({ id: config.partnerId, name: config.partnerName }));
  app.get("/api/feed", async () => ({ items: (await webhooks()).map(summarise) }));
  app.get("/api/summary", async () => summary(await webhooks()));
  app.get("/api/products", async () => {
    const mirror = buildMirror(await webhooks());
    const states = await Promise.all(mirror.map((m) => syncState(config.coreApiUrl, m.product, timeoutMs)));
    const failed = states.filter((s) => s === "unknown").length;
    if (config.coreApiUrl && failed) upstreamErrors.add(failed, { upstream: "core API" });
    return { items: mirror.map((m, i) => ({ ...m, sync: states[i] })) };
  });

  return app;
}
