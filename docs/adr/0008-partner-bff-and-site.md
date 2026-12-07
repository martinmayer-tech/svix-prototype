---
title: "ADR 0008: Partner BFF with a product mirror and a static site"
summary: "Each partner runs a Fastify BFF that reads its receiver, builds a product mirror, checks it against the core API, and serves a static site."
status: "accepted"
component: "partner-bff"
version: "0.7.0"
---
# ADR-0008 - Partner BFF with a product mirror and a static site

**Skill:** plan
**Feature:** 0000006-partner-bff-site
**Component:** partner-bff
**Decided by:** agent
**Date:** 2026-12-07

## Context

The north star asks for a BFF service and website for each partner. The receiver already stores each partner's webhooks.

## Decision

- One BFF process per partner, next to its receiver, with settings for the partner and the upstream URLs.
- The BFF stores nothing. It reads the receiver on each call.
- The mirror applies events in `occurredAt` order, since Svix does not promise delivery order.
- Each mirrored product carries a sync state from `core-api`, so the site shows what a filter or a lost webhook costs.
- A static site with one script module that polls every two seconds and builds the DOM with `textContent`.
- Scripted Playwright tests stand in for the Playwright MCP, as in ADR-0007.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Server push with SSE | Instant updates | A stream to keep open and test | Polling every two seconds meets the need |
| A single-page app framework | Richer UI | A build step and more code | Plain DOM code meets the need |
| Merge BFF and receiver | One process | Mixes the webhook API with the site API | Separate roles keep the receiver small |
| Server-rendered pages as in the portal | No client script | No live refresh | The site must follow events as they land |

## Affected Components

| Component | Impact |
|-----------|--------|
| partner-bff | New service and website |

## Consequences

**Positive:**
- Each partner sees its webhooks and a checked product copy in a browser.

**Negative:**
- Polling adds a call every two seconds per open page.

**Risks:**
- No sign-in suits a site on the partner's own network only.

## Related ADRs

- ADR-0006 - related-to
- ADR-0007 - related-to

## Supersedes

- None

## Superseded By

- None
