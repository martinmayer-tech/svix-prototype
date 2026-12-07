# API surface and auth tokens

Svix server 1.105.0, the open-source build.

## API surface

- The server answers `GET /api/v1/health` with 200 and the status of the database, the queue, and the cache. No token needed. [E-001]
- `GET /api/v1/health/ping` answers 204 with no body. Use it for a cheap liveness probe. [E-001]
- `svix-server --version` prints `svix-server 1.105.0`. The OpenAPI spec at `/api/v1/openapi.json` reports API version 1.1.1. [E-002]
- The spec lists 27 routes. They cover apps, endpoints, headers, secrets, recover, send-example, and stats. [E-002]
- The other routes cover messages, attempts, content expunge, resend, event types, app portal access, logout, and health. [E-002]
- The self-hosted server has no transformation routes. Transformations belong to Svix Cloud. [E-002]

## Tokens

- Every API call except health and the spec needs `Authorization: Bearer {token}`. A missing or malformed token gets 401 with `{"code":"authentication_failed","detail":"Invalid token"}`. [E-003]
- The token is a JWT signed with HS256 and the server's `SVIX_JWT_SECRET`. A token signed with another secret, or with `alg: none`, gets 401. [E-006]
- The `sub` claim names the org, such as `org_23rb8YdGqMT0qIzpgGwdXfHirMu`, the default org. [E-004]
- One server holds many orgs. A token for another org sees none of this org's apps, and the same uid can exist in each org. [E-004]
- A `sub` that is not a valid org id gets 400 `bad_token`. A token with no `sub` gets 401 with the detail "Invalid token (missing `sub`)". [E-005]
- The server allows 900 s of clock leeway on `exp`, `nbf`, and `iat`. A token 840 s past `exp` works, and one 960 s past fails. [E-007]
- The server ignores `iss`. A token with no `exp` never expires. [E-008]
- `svix-server jwt generate [ORG_ID]` prints a token for the default org, or the given one. It sets `iss: svix-server` and an `exp` 3650 days after `iat`. [E-009]
