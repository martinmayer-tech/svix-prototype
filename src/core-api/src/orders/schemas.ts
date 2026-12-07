// JSON Schemas for orders (0000007 REQ-003).
import { listQuery, pageOf } from "../lists.ts";

const status = { type: "string", enum: ["pending", "paid", "shipped", "cancelled"] } as const;
const productId = { type: "string", pattern: "^prd_[0-9a-z]{12}$" } as const;

export const orderInput = {
  type: "object",
  additionalProperties: false,
  required: ["customerId", "lines"],
  properties: {
    customerId: { type: "string", pattern: "^cus_[0-9a-z]{12}$" },
    lines: {
      type: "array",
      minItems: 1,
      maxItems: 50,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["productId", "quantity"],
        properties: { productId, quantity: { type: "integer", minimum: 1, maximum: 1000 } },
      },
    },
  },
} as const;

export const statusInput = {
  type: "object",
  additionalProperties: false,
  required: ["status"],
  properties: { status: { ...status, description: "pending to paid or cancelled, and paid to shipped or cancelled" } },
} as const;

export const order = {
  $id: "Order",
  type: "object",
  required: ["id", "customerId", "currency", "lines", "totalMinor", "status", "createdAt", "updatedAt"],
  properties: {
    id: { type: "string", pattern: "^ord_[0-9a-z]{12}$" },
    customerId: orderInput.properties.customerId,
    currency: { type: "string", pattern: "^[A-Z]{3}$" },
    lines: {
      type: "array",
      minItems: 1,
      maxItems: 50,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["productId", "sku", "name", "quantity", "unitPriceMinor", "lineTotalMinor"],
        properties: {
          productId,
          sku: { type: "string" },
          name: { type: "string" },
          quantity: { type: "integer", minimum: 1 },
          unitPriceMinor: { type: "integer", minimum: 0, description: "The product price when the order was placed" },
          lineTotalMinor: { type: "integer", minimum: 0 },
        },
      },
    },
    totalMinor: { type: "integer", minimum: 0, description: "The sum of the line totals" },
    status,
    createdAt: { type: "string", format: "date-time" },
    updatedAt: { type: "string", format: "date-time" },
  },
} as const;

export const orderStatus = status;
export const orderQuery = listQuery({ status, customerId: { type: "string" } });
export const orderPage = pageOf("Order");
