// In-memory product store. Data resets on restart (no database, per the north star).
import { randomBytes } from "node:crypto";

export interface ProductInput {
  sku: string;
  name: string;
  description?: string;
  priceMinor: number;
  currency: string;
  status: "draft" | "active" | "archived";
}

export interface Product extends ProductInput {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export class ConflictError extends Error {}

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
export function newId(prefix: string): string {
  const bytes = randomBytes(12);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `${prefix}_${out}`;
}

export class ProductStore {
  #items = new Map<string, Product>();

  create(input: ProductInput): Product {
    this.#assertSkuFree(input.sku);
    const now = new Date().toISOString();
    const product: Product = { id: newId("prd"), ...input, createdAt: now, updatedAt: now };
    this.#items.set(product.id, product);
    return product;
  }

  get(id: string): Product | undefined {
    return this.#items.get(id);
  }

  update(id: string, changes: Partial<ProductInput>): Product | undefined {
    const current = this.#items.get(id);
    if (!current) return undefined;
    if (changes.sku !== undefined && changes.sku !== current.sku) this.#assertSkuFree(changes.sku);
    const next: Product = { ...current, ...changes, updatedAt: new Date().toISOString() };
    this.#items.set(id, next);
    return next;
  }

  delete(id: string): boolean {
    return this.#items.delete(id);
  }

  list(): Product[] {
    return [...this.#items.values()];
  }

  #assertSkuFree(sku: string): void {
    for (const p of this.#items.values()) {
      if (p.sku === sku) throw new ConflictError(`A product with sku ${sku} exists.`);
    }
  }
}
