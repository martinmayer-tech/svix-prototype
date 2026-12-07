// Order rules over the shared in-memory collections (0000007 REQ-002, REQ-003, ADR-0009).
import { ConflictError, RuleError, newId } from "../collection.ts";
import type { Db } from "../db.ts";

export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";

// Each status lists the statuses it may move to. Shipped and cancelled are final.
export const STEPS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: [],
  cancelled: [],
};

export interface OrderLine {
  productId: string;
  sku: string;
  name: string;
  quantity: number;
  unitPriceMinor: number;
  lineTotalMinor: number;
}

export interface OrderInput {
  customerId: string;
  lines: { productId: string; quantity: number }[];
}

export interface Order {
  id: string;
  customerId: string;
  currency: string;
  lines: OrderLine[];
  totalMinor: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

// Copies each product's price, so a later price change or delete leaves the order intact.
export function createOrder(db: Db, input: OrderInput): Order {
  if (!db.customers.get(input.customerId)) throw new ConflictError(`No customer ${input.customerId}.`);
  const ids = input.lines.map((l) => l.productId);
  if (new Set(ids).size !== ids.length) throw new RuleError("List each product once, with its quantity.");
  const lines: OrderLine[] = [];
  const currencies = new Set<string>();
  for (const { productId, quantity } of input.lines) {
    const p = db.products.get(productId);
    if (!p) throw new ConflictError(`No product ${productId}.`);
    currencies.add(p.currency);
    lines.push({ productId, sku: p.sku, name: p.name, quantity, unitPriceMinor: p.priceMinor, lineTotalMinor: p.priceMinor * quantity });
  }
  if (currencies.size > 1) throw new RuleError(`An order takes one currency. These lines use ${[...currencies].sort().join(" and ")}.`);
  const now = new Date().toISOString();
  return db.orders.insert({
    id: newId("ord"), customerId: input.customerId, currency: [...currencies][0], lines,
    totalMinor: lines.reduce((sum, l) => sum + l.lineTotalMinor, 0), status: "pending", createdAt: now, updatedAt: now,
  });
}

// Moves an order one step. Returns undefined for an unknown order.
export function stepOrder(db: Db, id: string, to: OrderStatus): { order: Order; from: OrderStatus } | undefined {
  const current = db.orders.get(id);
  if (!current) return undefined;
  if (!STEPS[current.status].includes(to)) {
    const allowed = STEPS[current.status];
    throw new ConflictError(`An order cannot move from ${current.status} to ${to}. ${allowed.length ? `Allowed: ${allowed.join(", ")}.` : `${current.status} is final.`}`);
  }
  const order = db.orders.replace({ ...current, status: to, updatedAt: new Date().toISOString() })!;
  return { order, from: current.status };
}
