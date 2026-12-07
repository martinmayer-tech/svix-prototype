// Builds the partner's product mirror from webhooks, and checks it against the core API (0000006 REQ-002).
import { getJson } from "./upstream.ts";
import type { EventType, StoredWebhook } from "./feed.ts";

export type SyncState = "in-sync" | "different" | "missing" | "unknown";

export interface MirrorItem {
  product: Record<string, unknown> & { id: string; sku: string };
  lastEvent: { eventType: EventType; eventId: string; occurredAt: string };
  sync: SyncState;
}

// Applies events in event time order, since Svix does not promise delivery order.
// Ties keep the receive order.
export function buildMirror(items: StoredWebhook[]): Omit<MirrorItem, "sync">[] {
  const ordered = [...items].sort((x, y) =>
    x.payload.occurredAt.localeCompare(y.payload.occurredAt) || x.receivedAt.localeCompare(y.receivedAt));
  const products = new Map<string, Omit<MirrorItem, "sync">>();
  for (const w of ordered) {
    const lastEvent = { eventType: w.eventType, eventId: w.payload.id, occurredAt: w.payload.occurredAt };
    const data = w.payload.data ?? {};
    if (w.eventType === "product.deleted") products.delete(data.id);
    else if (data.product?.id) products.set(data.product.id, { product: data.product, lastEvent });
  }
  return [...products.values()].sort((x, y) => x.product.sku.localeCompare(y.product.sku) || x.product.id.localeCompare(y.product.id));
}

const FIELDS = ["id", "sku", "name", "description", "priceMinor", "currency", "status", "updatedAt"];

// Compares one mirrored product with the core API. Any failure gives `unknown`.
export async function syncState(coreApiUrl: string | undefined, product: Record<string, unknown>, timeoutMs: number): Promise<SyncState> {
  if (!coreApiUrl) return "unknown";
  try {
    const res = await getJson("core API", `${coreApiUrl.replace(/\/$/, "")}/v1/products/${encodeURIComponent(String(product.id))}`, timeoutMs);
    if (res.status === 404) return "missing";
    if (res.status !== 200) return "unknown";
    return FIELDS.every((f) => res.body?.[f] === product[f]) ? "in-sync" : "different";
  } catch {
    return "unknown";
  }
}
