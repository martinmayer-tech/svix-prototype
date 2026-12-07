# Partner receiver guide

`partner-receiver` is one partner's webhook API. Svix delivers the partner's webhooks to `POST /webhooks/svix`.

## Start a receiver

```sh
cd src/partner-receiver
PARTNER_ID=partner-a WEBHOOK_SECRET=whsec_... AUTH_MODE=bearer AUTH_VALUE=... npm start
```

| Variable | Meaning | Default |
|----------|---------|---------|
| `PARTNER_ID` | The partner's name | `partner` |
| `WEBHOOK_SECRET` | The Svix endpoint signing secret, `whsec_` plus base64 | none, required |
| `AUTH_MODE` | `none`, `bearer`, `api-key`, or `basic` | `none` |
| `AUTH_VALUE` | The token, the key, or `user:password` | empty |
| `HOST` | The address to bind | `127.0.0.1` |
| `PORT` | The port | `3200` |

## Checks

Each webhook passes three checks in this order:

1. Auth option. `bearer` and `basic` read `Authorization`. `api-key` reads `X-Api-Key`. A wrong or missing value returns 401.
2. Signature. The Svix SDK checks `svix-signature` against the raw body, and refuses a timestamp more than 5 minutes off. A failure returns 401.
3. Payload shape. The payload must match the schema of its `type`, from the [event catalogue](../../core-api/docs/events.md). A failure returns 422.

A pass returns 204. A repeat of a stored `svix-id` also returns 204 and stores nothing new, so Svix retries are safe.

## Register the endpoint in Svix

1. Create the endpoint with the receiver's URL, its signing secret, and the event types it wants.
2. Call `setHeaders` on the endpoint with the auth header. Svix ignores `headers` on endpoint create.
3. On Linux, Svix in Docker reaches a host receiver at `host.docker.internal`, and the receiver binds to `0.0.0.0`.

## Read received webhooks

`GET /v1/webhooks` lists the stored webhooks, newest first, with `svixId`, `eventType`, `receivedAt`, and `payload`.

## Signals

- Counters: `webhooks.received` by event type, and `webhooks.refused` by reason (`auth`, `signature`, `event-type`, or `schema`).
- Logs: `webhook received` and `webhook refused`, each with the `svix-id`.
