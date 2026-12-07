// JSON Schemas for categories (0000007 REQ-001).
import { listQuery, pageOf, nameQuery } from "../lists.ts";

export const categoryInput = {
  type: "object",
  additionalProperties: false,
  required: ["name", "slug"],
  properties: {
    name: { type: "string", minLength: 1, maxLength: 100 },
    slug: { type: "string", pattern: "^[a-z0-9]+(-[a-z0-9]+)*$", maxLength: 64, description: "Unique, lower case, words joined by hyphens" },
    description: { type: "string", maxLength: 1000 },
  },
} as const;

export const categoryPatch = { ...categoryInput, required: [], minProperties: 1 } as const;

export const category = {
  $id: "Category",
  type: "object",
  required: ["id", "name", "slug", "createdAt", "updatedAt"],
  properties: {
    id: { type: "string", pattern: "^cat_[0-9a-z]{12}$" },
    ...categoryInput.properties,
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
} as const;

export const categoryQuery = listQuery({ ...nameQuery });
export const categoryPage = pageOf("Category");
