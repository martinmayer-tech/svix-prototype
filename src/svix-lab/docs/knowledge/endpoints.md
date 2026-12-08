# Endpoints and portal access

Svix server 1.105.0, the open-source server.

## Create rules

- Endpoint ids start `ep_`. An endpoint holds `url`, `uid`, `description`, `version`, `disabled`, `eventTypes`, `filterTypes`, `channels`, `metadata`, `throttleRate`, `rateLimit`, `createdAt`, and `updatedAt`. [E-052]
- A new endpoint starts with `version` 1, `disabled` false, and an empty `description`. [E-052]
- An endpoint `uid` is unique per app. A duplicate gets 409, and `GET .../endpoint/{uid}` finds the endpoint. [E-052]
- The URL must use http or https. Any other scheme gets 422 `Endpoint URL schemes must be http or https`. [E-052]
- `metadata` values must be strings, as on an app. [E-052]
- `throttleRate` must be at least 1 when set. A 0 gets 422. [E-052]

## Updates

- `PUT` on an endpoint replaces it. It clears `description`, `uid`, `metadata`, and `channels` unless the body names them. [E-058]
- An endpoint shows a cleared `uid` as `null`. An app leaves the field out. [E-058, E-014]
- `PUT` keeps the custom headers, because they live on their own route. [E-058]
- `PATCH` changes only the named fields. `DELETE` answers 204, and a later `GET` answers 404. [E-058]

## Custom headers

- `PUT .../endpoint/{id}/headers` sets headers that Svix adds to each delivery. It answers 204. [E-053]
- `GET .../headers` hides `Authorization` and names it in `sensitive`. Svix still sends it. [E-053]
- Use a custom `Authorization` header to pass a partner's own auth to their receiver. [E-053]
- Svix refuses a header with the `svix-` prefix, and the keys `Content-Type` and `User-Agent`. Each gets 422. [E-054]
- `PATCH .../headers` adds or changes the named headers. A `null` value removes a header. [E-055]

## Disable

- `PATCH` with `disabled: true` stops delivery to the endpoint. The message endpoint list leaves it out. [E-056]
- Enabling the endpoint again does not send the messages it missed. Use `recover` or `resend` for those. [E-056, E-037]

## Throttle

- `throttleRate` holds the messages per second for an endpoint, and `rateLimit` mirrors it. [E-057]
- The OSS server 1.105.0 does not space a short burst. Five messages at a rate of 1 arrived within 1 s. [E-057]

## Send example

- `POST .../endpoint/{id}/send-example` with an `eventType` sends the first entry of the schema's `examples`. [E-059]
- The answer shows the new message with `{}` as its payload. The receiver gets the example itself. [E-059]
- A type with no schema examples gets 400 `invalid_scheme`. An unknown type gets 404. [E-059]

## App portal access

- `POST /auth/app-portal-access/{app_id}` answers `token` and `url`. A missing app gets 404. [E-060]
- The OSS server has no hosted portal. Its `url` is `https://docs.svix.com/app-portal/oss`. [E-060]
- The token is a JWT with `sub` set to the app id. It holds `iat`, `nbf`, `exp`, `iss`, and `org`, and lasts 672 h, which is 28 days. [E-060]
- A portal token reads its own app and its endpoints, and can create endpoints. It can also read event types. [E-061]
- A portal token gets 403 on the app list, and 404 on any other app. [E-061]
- `/auth/logout` answers 501 `not_implemented`. A portal token stays valid until it expires. [E-062]
- Give a partner a portal token only through a channel you trust, because logout cannot revoke it. [E-062]
