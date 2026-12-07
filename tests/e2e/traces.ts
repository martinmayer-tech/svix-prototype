// Searches the local OpenObserve for the services that sent spans since a time (feature 0000008, REQ-004).
// The auth header comes from .env.local. This helper never logs it.

export async function servicesWithSpans(env: Record<string, string>, sinceMs: number): Promise<string[]> {
  const base = env.O2_URL ?? "http://127.0.0.1:5080";
  const res = await fetch(`${base}/api/default/_search?type=traces`, {
    method: "POST",
    headers: { authorization: env.O2_AUTH_HEADER, "content-type": "application/json" },
    body: JSON.stringify({
      query: {
        sql: "SELECT service_name FROM \"default\" GROUP BY service_name",
        start_time: sinceMs * 1000,
        end_time: (Date.now() + 60_000) * 1000,
      },
    }),
  });
  if (!res.ok) throw new Error(`OpenObserve search answered ${res.status}`);
  const body = (await res.json()) as { hits: { service_name: string }[] };
  return body.hits.map((h) => h.service_name);
}
