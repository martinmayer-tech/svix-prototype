// Product event types and their payload schemas (0000003 REQ-002, ADR-0005).
// core-api owns these schemas. The relay registers them in Svix and checks each payload.
import { product } from "../products/schemas.ts";

export const PRODUCT_EVENTS_TOPIC = "core-api.product-events";

const { $id: _id, ...productShape } = product;
const productData = { ...productShape, additionalProperties: false };

function envelope(type: string, data: object) {
  return {
    type: "object",
    additionalProperties: false,
    required: ["id", "type", "occurredAt", "data"],
    properties: {
      id: { type: "string", pattern: "^evt_[0-9a-z]{12}$" },
      type: { const: type },
      occurredAt: { type: "string", format: "date-time" },
      data,
    },
  } as const;
}

export const eventTypes = {
  "product.created": {
    description: "A partner-visible product was created. The payload holds the new product.",
    schema: envelope("product.created", {
      type: "object", additionalProperties: false, required: ["product"], properties: { product: productData },
    }),
  },
  "product.updated": {
    description: "A product changed. The payload holds the product after the change and the names of the changed fields.",
    schema: envelope("product.updated", {
      type: "object",
      additionalProperties: false,
      required: ["product", "changed"],
      properties: {
        product: productData,
        changed: { type: "array", minItems: 1, uniqueItems: true, items: { type: "string", enum: Object.keys(productShape.properties) } },
      },
    }),
  },
  "product.deleted": {
    description: "A product was deleted. The payload holds its id and sku only.",
    schema: envelope("product.deleted", {
      type: "object",
      additionalProperties: false,
      required: ["id", "sku"],
      properties: { id: product.properties.id, sku: product.properties.sku },
    }),
  },
} as const;

export type EventType = keyof typeof eventTypes;
