# Signatures

Svix server 1.105.0 and the `svix` JS SDK 2.11.2.

## What a delivery holds

- Each delivery is a `POST` with `content-type: application/json` and `user-agent: Svix-Webhooks/1.105.0`. [E-019]
- `svix-id` holds the message id, such as `msg_...`. Use it to drop duplicates. [E-019]
- `svix-timestamp` holds the send time in Unix seconds. [E-019]
- The body is the payload as compact JSON. Svix keeps the key order and the Unicode text, and removes whitespace. [E-019]
- By default the server sends `svix-*` headers only, not the Standard Webhooks `webhook-*` names. [E-019]

## The v1 scheme

- `svix-signature` reads `v1,{base64}`. [E-019]
- The signed content is `{svix-id}.{svix-timestamp}.{raw body}`. [E-020]
- The key is the secret after `whsec_`, decoded from base64. The MAC is HMAC-SHA256, encoded in base64. [E-020]
- Verify against the raw body bytes. A parsed and re-serialised body can differ. [E-019, E-020]

## Secrets

- A new endpoint gets `whsec_` and 24 random bytes. `GET .../endpoint/{id}/secret` returns it. [E-021]
- A custom secret on create needs the `whsec_` prefix and 24 to 75 bytes. Anything else gets 422. [E-022]

## Rotation

- `POST .../endpoint/{id}/secret/rotate` answers 200. With no `key`, Svix makes a new random secret. [E-023]
- `rotate` also takes a chosen `key`. A key under 24 bytes gets 422. [E-024]
- After a rotation, the old secret keeps signing. Each delivery carries one signature per live secret, separated by spaces. [E-023]
- Two rotations give three signatures. A receiver with any one of the secrets still verifies. [E-023]

## Asymmetric signatures

- `svix-server asymmetric-key generate` prints a `whsk_` secret key of 64 bytes and a `whpk_` public key of 32 bytes. [E-025]
- An endpoint created with a `whsk_` secret signs with Ed25519. Its secret route returns the `whpk_` public key only. [E-025]
- Ed25519 signatures read `v1a,{base64}`, 64 bytes, over the same `{id}.{timestamp}.{body}` content. [E-025]
- With asymmetric keys, the receiver holds no secret that could forge a webhook. [E-025]

## The JS SDK

- `new Webhook(secret).verify(body, headers)` checks `v1` signatures. In SDK 2.11.2 it returns `undefined`, so parse the body after it passes. [E-026]
- The JS SDK throws on a header with only `v1a` signatures. Verify Ed25519 with `node:crypto`. [E-026, E-025]
- The SDK allows 300 s of clock skew each way. It throws "Message timestamp too old" or "too new" past that. [E-027]
- The SDK throws "No matching signature found" when the body changes by one character. [E-027]
- The SDK also accepts `webhook-id`, `webhook-timestamp`, and `webhook-signature`, the Standard Webhooks names. [E-028]
