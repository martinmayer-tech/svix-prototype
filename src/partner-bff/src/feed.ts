// Shapes the receiver's stored webhooks for the site (0000006 REQ-001, 0000007 REQ-005).
// The feed takes any event type. The product types always appear in the summary.
export const EVENT_TYPES = ["product.created", "product.updated", "product.deleted"] as const;
export type EventType = string;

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

// What an event is about, for any event type.
export interface Subject {
  kind: string;
  id: string;
  label: string;
}

export interface FeedItem {
  svixId: string;
  eventId: string;
  eventType: EventType;
  occurredAt: string;
  receivedAt: string;
  // Present for product events only.
  product?: ProductSummary;
  subject: Subject;
  changed?: string[];
}

function money(minor: number, currency: string) {
  let digits = 2;
  try { digits = new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2; } catch { /* keep 2 */ }
  return `${currency} ${(minor / 10 ** digits).toFixed(digits)}`;
}

function subjectOf(eventType: string, data: any): Subject {
  const kind = eventType.split(".")[0];
  const record = data?.[kind];
  const id = String(record?.id ?? data?.id ?? "");
  if (kind === "product") return { kind, id, label: [record?.sku ?? data?.sku, record?.name].filter(Boolean).join(" ") };
  if (kind === "category") return { kind, id, label: String(record?.name ?? data?.slug ?? id) };
  if (kind === "customer") return { kind, id, label: String(record?.name ?? id) };
  if (kind === "order" && record) {
    const total = money(record.totalMinor, record.currency);
    if (data.from && data.to) return { kind, id, label: `${data.from} to ${data.to}, ${total}` };
    const n = record.lines?.length ?? 0;
    return { kind, id, label: `${n} line${n === 1 ? "" : "s"}, ${total}` };
  }
  return { kind, id, label: id };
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
    subject: subjectOf(w.eventType, d),
  };
  if (w.eventType.startsWith("product.")) {
    item.product = p
      ? { id: p.id, sku: p.sku, name: p.name, priceMinor: p.priceMinor, currency: p.currency, status: p.status }
      : { id: d.id, sku: d.sku };
  }
  if (Array.isArray(d.changed)) item.changed = d.changed;
  return item;
}

export function summary(items: StoredWebhook[]) {
  const byType: Record<string, number> = Object.fromEntries(EVENT_TYPES.map((t) => [t, 0]));
  let last: string | null = null;
  for (const w of items) {
    byType[w.eventType] = (byType[w.eventType] ?? 0) + 1;
    if (last === null || w.receivedAt > last) last = w.receivedAt;
  }
  return { total: items.length, byType, lastReceivedAt: last };
}
