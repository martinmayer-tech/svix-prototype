// Customer rules over the shared in-memory collections (0000007 REQ-001, REQ-002).
import { ConflictError, applyPatch, newId } from "../collection.ts";
import type { Db } from "../db.ts";

export interface CustomerInput {
  email: string;
  name: string;
  country: string;
}

export interface Customer extends CustomerInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// Emails compare without case, so the store keeps them in lower case.
function assertEmailFree(db: Db, email: string, self?: string) {
  if (db.customers.find((c) => c.email === email && c.id !== self)) throw new ConflictError(`A customer with email ${email} exists.`);
}

export function createCustomer(db: Db, input: CustomerInput): Customer {
  const email = input.email.toLowerCase();
  assertEmailFree(db, email);
  const now = new Date().toISOString();
  return db.customers.insert({ id: newId("cus"), ...input, email, createdAt: now, updatedAt: now });
}

export function updateCustomer(db: Db, id: string, changes: Record<string, unknown>): { customer: Customer; changed: string[] } | undefined {
  const current = db.customers.get(id);
  if (!current) return undefined;
  const next = { ...changes };
  if (typeof next.email === "string") {
    next.email = next.email.toLowerCase();
    assertEmailFree(db, next.email as string, id);
  }
  const { next: record, changed } = applyPatch(current, next);
  if (changed.length === 0) return { customer: current, changed };
  return { customer: db.customers.replace({ ...record, updatedAt: new Date().toISOString() })!, changed };
}

// Refuses to delete a customer that has orders.
export function deleteCustomer(db: Db, id: string): Customer | undefined {
  const current = db.customers.get(id);
  if (!current) return undefined;
  const orders = db.orders.count((o) => o.customerId === id);
  if (orders > 0) throw new ConflictError(`Customer ${id} has ${orders} order${orders === 1 ? "" : "s"}. Orders stay for the record.`);
  db.customers.delete(id);
  return current;
}
