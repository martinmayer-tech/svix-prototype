// JSON Schemas for customers (0000007 REQ-001).
import { listQuery, pageOf, nameQuery } from "../lists.ts";

const country = { type: "string", pattern: "^[A-Z]{2}$", description: "ISO 3166-1 alpha-2 code" } as const;

export const customerInput = {
  type: "object",
  additionalProperties: false,
  required: ["email", "name", "country"],
  properties: {
    email: { type: "string", format: "email", maxLength: 254, description: "Unique, compared without case, stored in lower case" },
    name: { type: "string", minLength: 1, maxLength: 200 },
    country,
  },
} as const;

export const customerPatch = { ...customerInput, required: [], minProperties: 1 } as const;

export const customer = {
  $id: "Customer",
  type: "object",
  required: ["id", "email", "name", "country", "createdAt", "updatedAt"],
  properties: {
    id: { type: "string", pattern: "^cus_[0-9a-z]{12}$" },
    ...customerInput.properties,
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
} as const;

export const customerQuery = listQuery({ country, ...nameQuery });
export const customerPage = pageOf("Customer");
