---
title: "ADR 0007: Server-rendered partner portal over the Svix API"
summary: "A Fastify portal renders HTML forms with no client script, signs partners in from local settings, and manages each partner's Svix endpoints."
status: "accepted"
component: "partner-portal"
version: "0.6.0"
---
# ADR-0007 - Server-rendered partner portal over the Svix API

**Skill:** plan
**Feature:** 0000005-partner-portal
**Component:** partner-portal
**Decided by:** agent
**Date:** 2026-12-07

## Context

The north star asks for a portal where partners register endpoints with auth options. Self-hosted Svix has no hosted app portal.

## Decision

- A server-rendered Fastify site with escaped HTML templates and no client script, so a strict CSP holds.
- Seeded partners with passwords in `.env.local`, and a signed `SameSite=Strict` session cookie.
- A CSRF token per session on every form.
- One Svix app per partner with `uid` equal to the partner id. The portal keeps no data of its own.
- The auth option lives in endpoint metadata. The header lives in Svix endpoint headers.
- Scripted Playwright tests with axe scans stand in for the Playwright MCP the human suggested, which this session lacks.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Svix hosted app portal | Ready-made UI | Svix Cloud only, and its host is blocked here | Not available self-hosted |
| A single-page app with a JSON API | Richer UI | A build step and client script | Forms meet the need with less code |
| OIDC sign-in | Real identity | Needs an identity provider | Out of scope for a local prototype |
| Playwright MCP | The human's suggestion | Not attached to this session | Scripted tests run here and in CI |

## Affected Components

| Component | Impact |
|-----------|--------|
| partner-portal | New website |

## Consequences

**Positive:**
- Partners self-serve endpoints with auth options, with no client script to secure.

**Negative:**
- Plain forms give a basic UI with no live updates.

**Risks:**
- Seeded passwords suit a local prototype only.

## Related ADRs

- ADR-0006 - related-to

## Supersedes

- None

## Superseded By

- None
