---
title: "ADR 0006: Partner receiver checks and auth options"
summary: "Each partner receiver checks the endpoint auth option, then the Svix signature, then the event schema, and keeps each svix-id once."
status: "proposed"
component: "partner-receiver"
version: "0.5.0"
---
# ADR-0006 - Partner receiver checks and auth options

**Skill:** plan
**Feature:** 0000004-partner-receiver
**Component:** partner-receiver
**Decided by:** agent
**Date:** 2026-12-07

## Context

The north star asks for auth options on partner endpoints and a payload shape per webhook. Svix signs every webhook and can add headers per endpoint.

## Decision

- Four auth options: none, bearer, API key in `X-Api-Key`, and basic. Svix sends the header that `endpoint.setHeaders` stores.
- The signature check always runs, whatever the auth option.
- The receiver checks auth first, then the signature, then the schema, and answers 401, 401, or 422.
- The receiver keeps each `svix-id` once, so Svix retries add nothing.
- The `core-api` spec documents each webhook under OpenAPI 3.1 `webhooks`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Signature only | Fewer settings | No auth options, against the north star | The north star asks for auth options |
| Token in the URL | No header support needed | Tokens leak into logs | Svix supports headers |
| One route per event type | Shape in the path | Svix sends all types to one URL per endpoint | One URL per endpoint is the Svix model |
| A separate spec for webhooks | Smaller spec files | Two specs to keep in step | OpenAPI 3.1 has `webhooks` |

## Affected Components

| Component | Impact |
|-----------|--------|
| partner-receiver | New service per partner, spec change |

## Consequences

**Positive:**
- A partner gets defence in depth with a known payload shape.

**Negative:**
- Each receiver needs two secrets: the signing secret and the auth value.

**Risks:**
- A misread auth option refuses every webhook. Svix shows the failed attempts.

## Related ADRs

- ADR-0005 - related-to

## Supersedes

- None

## Superseded By

- None
