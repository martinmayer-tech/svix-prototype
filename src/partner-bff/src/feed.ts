// Shapes the receiver's stored webhooks for the site (0000006 REQ-001).
export const EVENT_TYPES = ["product.created", "product.updated", "product.deleted"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export interface StoredWebhook {
  svixId: string;
  eventType: EventType;
  receivedAt: string;
  payload: { id: string; type: EventType; occurredAt: string; data: any };
}

export interface ProductSummary {
  id: string;
  sku: string;
  name?: string;
  priceMinor?: number;
  currency?: string;
  status?: string;
}

export interface FeedItem {
  svixId: string;
  eventId: string;
  eventType: EventType;
  occurredAt: string;
  receivedAt: string;
  product: ProductSummary;
  changed?: string[];
}

export function summarise(w: StoredWebhook): FeedItem {
  const d = w.payload.data ?? {};
  const p = d.product;
  const item: FeedItem = {
    svixId: w.svixId,
    eventId: w.payload.id,
    eventType: w.eventType,
    occurredAt: w.payload.occurredAt,
    receivedAt: w.receivedAt,
    product: p
      ? { id: p.id, sku: p.sku, name: p.name, priceMinor: p.priceMinor, currency: p.currency, status: p.status }
      : { id: d.id, sku: d.sku },
  };
  if (Array.isArray(d.changed)) item.changed = d.changed;
  return item;
}

export function summary(items: StoredWebhook[]) {
  const byType = Object.fromEntries(EVENT_TYPES.map((t) => [t, 0])) as Record<EventType, number>;
  let last: string | null = null;
  for (const w of items) {
    if (w.eventType in byType) byType[w.eventType]++;
    if (last === null || w.receivedAt > last) last = w.receivedAt;
  }
  return { total: items.length, byType, lastReceivedAt: last };
}
