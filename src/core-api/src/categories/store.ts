// Category rules over the shared in-memory collections (0000007 REQ-001, REQ-002).
import { ConflictError, applyPatch, newId } from "../collection.ts";
import type { Db } from "../db.ts";

export interface CategoryInput {
  name: string;
  slug: string;
  description?: string;
}

export interface Category extends CategoryInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

function assertSlugFree(db: Db, slug: string) {
  if (db.categories.find((c) => c.slug === slug)) throw new ConflictError(`A category with slug ${slug} exists.`);
}

export function createCategory(db: Db, input: CategoryInput): Category {
  assertSlugFree(db, input.slug);
  const now = new Date().toISOString();
  return db.categories.insert({ id: newId("cat"), ...input, createdAt: now, updatedAt: now });
}

export function updateCategory(db: Db, id: string, changes: Record<string, unknown>): { category: Category; changed: string[] } | undefined {
  const current = db.categories.get(id);
  if (!current) return undefined;
  if (typeof changes.slug === "string" && changes.slug !== current.slug) assertSlugFree(db, changes.slug);
  const { next, changed } = applyPatch(current, changes);
  if (changed.length === 0) return { category: current, changed };
  return { category: db.categories.replace({ ...next, updatedAt: new Date().toISOString() })!, changed };
}

// Refuses to delete a category that a product uses.
export function deleteCategory(db: Db, id: string): Category | undefined {
  const current = db.categories.get(id);
  if (!current) return undefined;
  const used = db.products.count((p) => p.categoryId === id);
  if (used > 0) throw new ConflictError(`Category ${id} has ${used} product${used === 1 ? "" : "s"}. Move or delete them first.`);
  db.categories.delete(id);
  return current;
}
