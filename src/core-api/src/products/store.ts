// Product rules over the shared in-memory collections.
import { ConflictError, applyPatch, newId } from "../collection.ts";
import type { Db } from "../db.ts";

export { ConflictError, newId } from "../collection.ts";

export interface ProductInput {
  sku: string;
  name: string;
  description?: string;
  priceMinor: number;
  currency: string;
  status: "draft" | "active" | "archived";
  categoryId?: string;
}

export interface Product extends ProductInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

function assertSkuFree(db: Db, sku: string) {
  if (db.products.find((p) => p.sku === sku)) throw new ConflictError(`A product with sku ${sku} exists.`);
}

function assertCategory(db: Db, categoryId: string | undefined | null) {
  if (categoryId && !db.categories.get(categoryId)) throw new ConflictError(`No category ${categoryId}.`);
}

export function createProduct(db: Db, input: ProductInput): Product {
  assertSkuFree(db, input.sku);
  assertCategory(db, input.categoryId);
  const now = new Date().toISOString();
  return db.products.insert({ id: newId("prd"), ...input, createdAt: now, updatedAt: now });
}

export function updateProduct(db: Db, id: string, changes: Record<string, unknown>): { product: Product; changed: string[] } | undefined {
  const current = db.products.get(id);
  if (!current) return undefined;
  if (typeof changes.sku === "string" && changes.sku !== current.sku) assertSkuFree(db, changes.sku);
  assertCategory(db, changes.categoryId as string | null | undefined);
  const { next, changed } = applyPatch(current, changes);
  if (changed.length === 0) return { product: current, changed };
  return { product: db.products.replace({ ...next, updatedAt: new Date().toISOString() })!, changed };
}
