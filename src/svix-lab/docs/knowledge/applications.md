# Applications

An application holds the endpoints and messages of one consumer, such as one partner.

## Identity

- Svix makes each app id: `app_` plus 27 letters and digits, a KSUID. [E-010]
- The `uid` is optional. Use it to hold your own key for the consumer. A new app returns `id`, `name`, `metadata`, `throttleRate`, `createdAt`, and `updatedAt`, plus `uid` when set. [E-010]
- A uid must match `[a-zA-Z0-9-_.]`, hold at most 256 characters, and must not start with `app_`. A breach gets 422. [E-012]
- Every route that takes an app id also takes the uid. [E-013]
- A second app with the same uid gets 409 `conflict`. [E-011]
- `POST /api/v1/app?get_if_exists=true` returns the existing app with 200 and leaves it unchanged, even if the body differs. [E-011]

## Changes

- `PATCH` changes the fields it names and keeps the rest. [E-014]
- `PUT` replaces the whole app. Each field it leaves out resets: `metadata` to `{}`, `throttleRate` to null, and `uid` to none. [E-014]
- `PUT` on a missing id or uid creates an app with 201. The path value does not become the uid. Without a `uid` in the body, each such `PUT` makes another app. [E-014]
- With the uid in the body, `PUT /api/v1/app/{uid}` works as an upsert: 201 the first time, then 200 on the same app. [E-014]
- Metadata maps string keys to string values. A number gets 422. [E-015]
- `throttleRate` caps messages per second for the app. `rateLimit` mirrors it in replies, and shows only when set. [E-015]
- `DELETE` answers 204. A later read answers 404. [E-013]

## Idempotency

- An `idempotency-key` header on a `POST` makes a repeat return the first response, with the same status and id, even when the body differs. [E-016]

## Lists

- Lists take `limit` from 1 to 250. A higher limit gets 422. [E-017]
- A list reply holds `data`, `iterator`, `prevIterator`, and `done`. Pass `iterator` back to read the next page. [E-017]
- Lists sort by id, ascending by default. `order=descending` reverses it. [E-017]
- Svix ids are KSUIDs. The base62 part starts with the creation time in whole seconds, so id order is time order to the second. [E-017]
- Two objects made in the same second can list in either order. Sort by your own field when order matters. [E-017]
- An iterator with the wrong id prefix gets 422. [E-017]

## Errors

- 401, 404, and 409 answer `{code, detail}`, such as `{"code":"not_found","detail":"Entity not found"}`. [E-018]
- 422 answers `{"detail": [{loc, msg, type}]}`, in the FastAPI style. A body that fails to parse has type `value_error.jsondecode`. [E-018]
