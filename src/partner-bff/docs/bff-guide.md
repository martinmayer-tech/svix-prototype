# Partner BFF guide

The partner BFF is one partner's backend for frontend. It reads the partner's receiver, builds a product mirror, and serves the partner site. ADR-0008 records the design.

## Run a partner pair

1. Start the stack, `core-api`, and the relay. The [partner portal guide](../../partner-portal/docs/portal-guide.md) shows the relay command.
2. Start a receiver for the partner on port 3200. The [partner receiver guide](../../partner-receiver/docs/receiver-guide.md) lists its settings.
3. Start the BFF from the repo root:

   ```sh
   PARTNER_ID=partner-a PARTNER_NAME="Partner A" RECEIVER_URL=http://127.0.0.1:3200 CORE_API_URL=http://127.0.0.1:3000 \
     node --env-file=.env.local --import @svix-prototype/telemetry/register src/partner-bff/src/server.ts
   ```

4. Open `http://127.0.0.1:3400`.

For a second partner, start another receiver and BFF on other ports.

## Settings

| Variable | Purpose |
|----------|---------|
| `PARTNER_ID`, `PARTNER_NAME` | The partner that the site shows |
| `RECEIVER_URL` | The partner's receiver. Required. |
| `CORE_API_URL` | The core API for the sync check. Without it, every product shows `unknown`. |
| `HOST`, `PORT` | The listen address. The defaults are `127.0.0.1` and `3400`. |

## API

| Call | Answer |
|------|--------|
| `GET /api/partner` | The partner id and name |
| `GET /api/feed` | The received webhooks of any event type, newest first, each with `svixId`, `eventId`, `eventType`, `occurredAt`, `receivedAt`, `subject`, `product` for product events, and `changed` for updates |
| `GET /api/summary` | `total`, `byType` counts for the product types and every other type received, and `lastReceivedAt` |
| `GET /api/products` | The mirror, sorted by sku. Each item holds `product`, `lastEvent`, and `sync`. |
| `GET /health` | `{"status":"ok"}` |

If the receiver fails or takes over 2 s, each `/api` call answers 502 with a problem body.

## Subjects

Each feed item has a `subject` with `kind`, `id`, and `label`. The label names the record in a few words, such as a product's sku and name, or an order's step and total. A customer label shows the name only.

## Product mirror

The BFF sorts the webhooks by `occurredAt`, then applies them in turn:

- `product.created` and `product.updated` set the product.
- `product.deleted` removes it.

Svix does not promise delivery order, so the event time decides, not the receive time.

## Sync state

The BFF reads each mirrored product from `core-api`, in parallel, with a 2 s limit for each call.

| State | Meaning |
|-------|---------|
| `in-sync` | The core API holds the same fields and `updatedAt` |
| `different` | The core API holds other values. A filter or a lost webhook left the mirror behind. |
| `missing` | The core API answers 404. The partner missed the delete. |
| `unknown` | No core API is set, or the call failed |

## Telemetry

The counter `bff.upstream.errors` counts failed upstream calls by `upstream`. The HTTP calls to the receiver and `core-api` join the request trace.

## Tests

- `npm test -w @svix-prototype/partner-bff` runs the system tests against a fake receiver and a fake core API.
- `npm run test:e2e` runs two partner sites with different filters on the live stack.
