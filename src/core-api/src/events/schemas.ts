// Event types and their payload schemas (0000003 REQ-002, 0000007 REQ-005, ADR-0005, ADR-0009).
// core-api owns these schemas. The relay registers them in Svix and checks each payload.
import { product } from "../products/schemas.ts";
import { category } from "../categories/schemas.ts";
import { customer } from "../customers/schemas.ts";
import { order, orderStatus } from "../orders/schemas.ts";

// Every resource's events share this topic. The name predates the other resources (ADR-0009).
export const PRODUCT_EVENTS_TOPIC = "core-api.product-events";

// A record schema as an event payload: no $id, and closed.
function closed<S extends { $id: string; properties: object }>(schema: S) {
  const { $id: _id, ...shape } = schema;
  return { ...shape, additionalProperties: false } as const;
}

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

function created(type: string, key: string, record: object, description: string) {
  return { description, schema: envelope(type, { type: "object", additionalProperties: false, required: [key], properties: { [key]: record } }) };
}

function updated(type: string, key: string, record: { properties: object }, description: string) {
  return {
    description,
    schema: envelope(type, {
      type: "object",
      additionalProperties: false,
      required: [key, "changed"],
      properties: {
        [key]: record,
        changed: { type: "array", minItems: 1, uniqueItems: true, items: { type: "string", enum: Object.keys(record.properties) } },
      },
    }),
  };
}

// Deleted events carry ids only, so a webhook holds no more data than it needs.
function deleted(type: string, ids: Record<string, object>, description: string) {
  return { description, schema: envelope(type, { type: "object", additionalProperties: false, required: Object.keys(ids), properties: ids }) };
}

const productData = closed(product);
const categoryData = closed(category);
const customerData = closed(customer);
const orderData = closed(order);

export const eventTypes = {
  "product.created": created("product.created", "product", productData, "A partner-visible product was created. The payload holds the new product."),
  "product.updated": updated("product.updated", "product", productData, "A product changed. The payload holds the product after the change and the names of the changed fields."),
  "product.deleted": deleted("product.deleted", { id: product.properties.id, sku: product.properties.sku }, "A product was deleted. The payload holds its id and sku only."),
  "category.created": created("category.created", "category", categoryData, "A category was created. The payload holds the new category."),
  "category.updated": updated("category.updated", "category", categoryData, "A category changed. The payload holds the category after the change and the names of the changed fields."),
  "category.deleted": deleted("category.deleted", { id: category.properties.id, slug: category.properties.slug }, "A category was deleted. The payload holds its id and slug only."),
  "customer.created": created("customer.created", "customer", customerData, "A customer was created. The payload holds the new customer."),
  "customer.updated": updated("customer.updated", "customer", customerData, "A customer changed. The payload holds the customer after the change and the names of the changed fields."),
  "customer.deleted": deleted("customer.deleted", { id: customer.properties.id }, "A customer was deleted. The payload holds its id only."),
  "order.created": created("order.created", "order", orderData, "A customer placed an order. The payload holds the order with its priced lines."),
  "order.status_changed": {
    description: "An order moved one status step. The payload holds the order after the step, and the old and new status.",
    schema: envelope("order.status_changed", {
      type: "object",
      additionalProperties: false,
      required: ["order", "from", "to"],
      properties: { order: orderData, from: orderStatus, to: orderStatus },
    }),
  },
} as const;

export type EventType = keyof typeof eventTypes;
