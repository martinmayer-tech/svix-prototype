# Partner portal guide

The partner portal is the website where partners register their webhook endpoints. It runs on `http://127.0.0.1:3300` and calls the local Svix server. ADR-0007 records the design.

## Run the portal

1. Run `npm run stack:up`. It adds the portal settings to `.env.local` and starts Svix.
2. Start the relay, so Svix holds the event types:

   ```sh
   node --env-file=.env.local --import @svix-prototype/telemetry/register src/event-relay/src/main.ts
   ```

3. Start the portal from the repo root:

   ```sh
   node --env-file=.env.local --import @svix-prototype/telemetry/register src/partner-portal/src/server.ts
   ```

4. Open `http://127.0.0.1:3300` and sign in. The partner passwords are `PORTAL_PASSWORD_PARTNER_A` and `PORTAL_PASSWORD_PARTNER_B` in `.env.local`.

## Settings

| Variable | Purpose |
|----------|---------|
| `PORTAL_PARTNERS` | Partners as `id:Name`, separated by commas. Each id is the partner's Svix application uid. |
| `PORTAL_PASSWORD_{ID}` | The password for one partner. The id is in upper case, with each hyphen as an underscore. It needs 12 characters or more. |
| `PORTAL_SESSION_SECRET` | The key that signs session cookies and CSRF tokens. It needs 32 characters or more. |
| `SVIX_SERVER_URL`, `SVIX_API_TOKEN` | The Svix server and its token. |
| `HOST`, `PORT` | The listen address. The defaults are `127.0.0.1` and `3300`. |

## Pages

| Page | Purpose |
|------|---------|
| `/login` | Sign in as a partner |
| `/endpoints` | List the partner's endpoints |
| `/endpoints/new` | Add an endpoint with a URL, event types, and an auth option |
| `/endpoints/{id}` | Show the endpoint, its signing secret, and its last 20 attempts. Delete it. |
| `/event-types` | Show each event type and its payload schema |

## Auth options

Svix sends the auth option as a custom header on every delivery. The portal never shows the credential again.

| Option | Header that Svix sends |
|--------|------------------------|
| None | No extra header. The receiver checks the Svix signature only. |
| Bearer token | `Authorization: Bearer {token}` |
| API key | `X-Api-Key: {key}` |
| Basic | `Authorization: Basic {base64 of user:password}` |

The [partner receiver guide](../../partner-receiver/docs/receiver-guide.md) shows how a receiver checks each option and the signature.

## Security

- The session cookie is `HttpOnly` and `SameSite=Strict`, and lasts 8 hours.
- Every form carries a CSRF token bound to the session. A POST without it gets 403.
- Every Svix call names the signed-in partner's application. Another partner's endpoint id returns 404.
- The content security policy allows no script, and no form target off the site.
- The portal serves plain HTTP on localhost. A deployment behind TLS must set the cookie `Secure` flag.

## Telemetry

The counter `portal.endpoints.created` counts new endpoints by `auth.mode`. Fastify, HTTP, and Pino traces and logs go to OpenObserve through the `telemetry` library.

## Tests

- `npm test -w @svix-prototype/partner-portal` runs the system tests against a fake Svix.
- `npm run test:e2e` drives the portal in Chromium against the live stack, with an axe accessibility scan on each page.
