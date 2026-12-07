// A fake OTLP HTTP receiver for system tests. It stores each JSON body by signal.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";

export type Signal = "traces" | "metrics" | "logs";

export interface Receiver {
  endpoint: string;
  bodies: Record<Signal, any[]>;
  headers: Record<string, string | string[] | undefined>[];
  waitFor(check: () => boolean, timeoutMs?: number): Promise<void>;
  close(): Promise<void>;
}

export async function startReceiver(): Promise<Receiver> {
  const bodies: Record<Signal, any[]> = { traces: [], metrics: [], logs: [] };
  const headers: Receiver["headers"] = [];
  const server: Server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      const signal = req.url?.split("/").pop() as Signal;
      if (signal in bodies) {
        bodies[signal].push(JSON.parse(Buffer.concat(chunks).toString("utf8")));
        headers.push(req.headers);
      }
      res.writeHead(200, { "content-type": "application/json" });
      res.end("{}");
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const { port } = server.address() as AddressInfo;
  return {
    endpoint: `http://127.0.0.1:${port}`,
    bodies,
    headers,
    async waitFor(check, timeoutMs = 10_000) {
      const end = Date.now() + timeoutMs;
      while (!check()) {
        if (Date.now() > end) throw new Error("timed out waiting for telemetry");
        await new Promise((r) => setTimeout(r, 100));
      }
    },
    close: () => new Promise<void>((done) => server.close(() => done())),
  };
}

// Flattens OTLP JSON bodies into plain records for assertions.
export function spans(r: Receiver): any[] {
  return r.bodies.traces.flatMap((b) => b.resourceSpans.flatMap((rs: any) =>
    rs.scopeSpans.flatMap((ss: any) => ss.spans.map((s: any) => ({ ...s, resource: rs.resource })))));
}

export function logRecords(r: Receiver): any[] {
  return r.bodies.logs.flatMap((b) => b.resourceLogs.flatMap((rl: any) =>
    rl.scopeLogs.flatMap((sl: any) => sl.logRecords.map((l: any) => ({ ...l, resource: rl.resource })))));
}

export function metrics(r: Receiver): any[] {
  return r.bodies.metrics.flatMap((b) => b.resourceMetrics.flatMap((rm: any) =>
    rm.scopeMetrics.flatMap((sm: any) => sm.metrics.map((m: any) => ({ ...m, resource: rm.resource })))));
}

export function attr(attributes: any[] | undefined, key: string): unknown {
  const a = attributes?.find((x) => x.key === key);
  if (!a) return undefined;
  const v = a.value;
  return v.stringValue ?? v.intValue ?? v.doubleValue ?? v.boolValue;
}
