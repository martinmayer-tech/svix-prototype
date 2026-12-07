// Shared list helpers: the paging query, the page schema, and the cursor check.
import type { FastifyReply } from "fastify";
import type { Collection } from "./collection.ts";
import { encodeCursor, decodeCursor } from "./cursor.ts";
import { sendProblem } from "./problem.ts";

export const pagingProperties = {
  limit: { type: "integer", minimum: 1, maximum: 100, default: 20 },
  cursor: { type: "string", description: "Opaque token from nextCursor" },
} as const;

// A closed query schema: paging plus the resource's filters. An unknown field gets 400.
export function listQuery<P extends object>(filters: P) {
  return { type: "object", additionalProperties: false, properties: { ...pagingProperties, ...filters } } as const;
}

export function pageOf(ref: string) {
  return {
    type: "object",
    required: ["items", "nextCursor"],
    properties: { items: { type: "array", items: { $ref: `${ref}#` } }, nextCursor: { type: ["string", "null"] } },
  } as const;
}

export const nameQuery = { q: { type: "string", minLength: 1, maxLength: 100, description: "Case-insensitive text match" } } as const;

export function contains(value: string | undefined, q: string | undefined) {
  return q === undefined || (value ?? "").toLowerCase().includes(q.toLowerCase());
}

// Sends one page, or 400 for a bad cursor.
export function sendPage<T extends { id: string }>(
  reply: FastifyReply, store: Collection<T>, query: { limit: number; cursor?: string }, match: (value: T) => boolean,
) {
  const after = query.cursor === undefined ? 0 : decodeCursor(query.cursor);
  if (after === null) return sendProblem(reply, 400, "The cursor is not valid.");
  const page = store.page(query.limit, after, match);
  return { items: page.items, nextCursor: page.last === null ? null : encodeCursor(page.last) };
}
