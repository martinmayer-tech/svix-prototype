// A generic in-memory collection with filtered cursor paging in creation order (0000007, ADR-0009).
// Data resets on restart, as the north star allows.
import { randomBytes } from "node:crypto";

// A rule clash, such as a duplicate key or a missing link. Routes answer 409.
export class ConflictError extends Error {}

// A request the schema allows but the rules refuse, such as mixed currencies. Routes answer 400.
export class RuleError extends Error {}

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyz";
export function newId(prefix: string): string {
  let out = "";
  for (const b of randomBytes(12)) out += ALPHABET[b % ALPHABET.length];
  return `${prefix}_${out}`;
}

export class Collection<T extends { id: string }> {
  #items = new Map<string, { seq: number; value: T }>();
  #next = 1;

  insert(value: T): T {
    this.#items.set(value.id, { seq: this.#next++, value });
    return value;
  }

  get(id: string): T | undefined {
    return this.#items.get(id)?.value;
  }

  // Replaces a record in place, so it keeps its position in lists.
  replace(value: T): T | undefined {
    const entry = this.#items.get(value.id);
    if (!entry) return undefined;
    entry.value = value;
    return value;
  }

  delete(id: string): boolean {
    return this.#items.delete(id);
  }

  find(match: (value: T) => boolean): T | undefined {
    for (const { value } of this.#items.values()) if (match(value)) return value;
    return undefined;
  }

  count(match: (value: T) => boolean): number {
    let n = 0;
    for (const { value } of this.#items.values()) if (match(value)) n++;
    return n;
  }

  // Returns up to `limit` matching records after position `after`, and the last position when more remain.
  page(limit: number, after = 0, match: (value: T) => boolean = () => true): { items: T[]; last: number | null } {
    const items: T[] = [];
    let last = 0;
    for (const { seq, value } of this.#items.values()) {
      if (seq <= after || !match(value)) continue;
      if (items.length === limit) return { items, last };
      items.push(value);
      last = seq;
    }
    return { items, last: null };
  }
}

// Applies a PATCH body. A null value removes an optional field. Returns the next record and the changed fields.
export function applyPatch<T extends object>(current: T, changes: Record<string, unknown>): { next: T; changed: string[] } {
  const next: Record<string, unknown> = { ...(current as Record<string, unknown>) };
  const changed: string[] = [];
  for (const [key, value] of Object.entries(changes)) {
    const before = (current as Record<string, unknown>)[key];
    if (value === null) {
      if (key in next) { delete next[key]; changed.push(key); }
    } else if (before !== value) {
      next[key] = value;
      changed.push(key);
    }
  }
  return { next: next as T, changed };
}
