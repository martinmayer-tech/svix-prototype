// JSON calls to the receiver and the core API. It uses node:http, so the HTTP instrumentation traces each call.
import http from "node:http";
import https from "node:https";

export class UpstreamError extends Error {
  readonly upstream: string;
  readonly status: number | undefined;
  constructor(upstream: string, message: string, status?: number) {
    super(message);
    this.upstream = upstream;
    this.status = status;
  }
}

// Returns the status and the parsed body. A timeout or a network error throws UpstreamError.
export function getJson(upstream: string, url: string, timeoutMs: number): Promise<{ status: number; body: any }> {
  const lib = url.startsWith("https:") ? https : http;
  return new Promise((resolve, reject) => {
    const req = lib.get(url, { headers: { accept: "application/json" }, timeout: timeoutMs }, (res) => {
      const chunks: Buffer[] = [];
      res.on("data", (c: Buffer) => chunks.push(c));
      res.on("end", () => {
        const text = Buffer.concat(chunks).toString("utf8");
        try {
          resolve({ status: res.statusCode ?? 0, body: text ? JSON.parse(text) : undefined });
        } catch {
          reject(new UpstreamError(upstream, `${upstream} sent a body that is not JSON`, res.statusCode));
        }
      });
      res.on("error", (err) => reject(new UpstreamError(upstream, `${upstream} failed: ${err.message}`)));
    });
    req.on("timeout", () => req.destroy(new Error(`no answer in ${timeoutMs} ms`)));
    req.on("error", (err) => reject(new UpstreamError(upstream, `${upstream} failed: ${err.message}`)));
  });
}
