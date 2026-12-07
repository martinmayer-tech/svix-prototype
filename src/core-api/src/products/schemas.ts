// JSON Schemas for products. Fastify validates with them, and @fastify/swagger publishes them.
import { listQuery, pageOf, nameQuery } from "../lists.ts";

export const productInput = {
  type: "object",
  additionalProperties: false,
  required: ["sku", "name", "priceMinor", "currency", "status"],
  properties: {
    sku: { type: "string", minLength: 1, maxLength: 64 },
    name: { type: "string", minLength: 1, maxLength: 200 },
    description: { type: "string", maxLength: 2000 },
    priceMinor: { type: "integer", minimum: 0, description: "Price in the currency's minor unit" },
    currency: { type: "string", pattern: "^[A-Z]{3}$" },
    status: { type: "string", enum: ["draft", "active", "archived"] },
    categoryId: { type: "string", pattern: "^cat_[0-9a-z]{12}$", description: "The product's category. Optional." },
  },
} as const;

// A PATCH body: any field, at least one. `categoryId: null` removes the category.
export const productPatch = {
  ...productInput,
  required: [],
  minProperties: 1,
  properties: {
    ...productInput.properties,
    categoryId: { type: ["string", "null"], pattern: "^cat_[0-9a-z]{12}$", description: "A category id, or null to remove it" },
  },
} as const;

export const product = {
  $id: "Product",
  type: "object",
  required: ["id", "sku", "name", "priceMinor", "currency", "status", "createdAt", "updatedAt"],
  properties: {
    id: { type: "string", pattern: "^prd_[0-9a-z]{12}$" },
    ...productInput.properties,
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
} as const;

export const problem = {
  $id: "Problem",
  type: "object",
  description: "RFC 9457 problem details",
  required: ["type", "title", "status"],
  properties: {
    type: { type: "string" },
    title: { type: "string" },
    status: { type: "integer" },
    detail: { type: "string" },
    instance: { type: "string" },
  },
} as const;

export const idParams = {
  type: "object",
  required: ["id"],
  properties: { id: { type: "string" } },
} as const;

export const productQuery = listQuery({
  status: { type: "string", enum: ["draft", "active", "archived"] },
  categoryId: { type: "string" },
  ...nameQuery,
});

export const productPage = pageOf("Product");
