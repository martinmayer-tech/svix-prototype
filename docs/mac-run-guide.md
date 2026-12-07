---
title: "Mac run guide"
summary: "The checks that the cloud run could not make, with steps and expected results for a local run on a Mac."
---
# Mac run guide

The cloud session ran every test that a Linux container can run. This guide lists the checks that need a Mac, a headed browser, or a person. ADR-0010 records the split.

## What the cloud run proved

| Check | Evidence |
|-------|----------|
| Unit and system tests for every component | `npm test` in CI |
| Kafka to Svix delivery, with each auth option | `npm run test:stack` in CI |
| The portal, two partner sites, and the whole journey in Chromium | `npm run test:e2e` in CI |
| Traces from six services in OpenObserve | `tests/e2e/journey.spec.ts`, through the search API |
| No serious or critical axe finding on any page in the tests | `npm run test:e2e` |
| Each Svix fact in the knowledge base | `npm run test:lab` in CI |

## Before you start

1. Install Docker Desktop for Mac, Node.js 22.18 or later, and Git.
2. Clone the repo and run `npm ci` twice. The second run settles the workspace links.
3. Run `npx playwright install chromium webkit`.
4. Run `npm run stack:up`. It writes `.env.local` with random logins and starts the stack.

## Checks to run

### M-1: the stack on Apple silicon

1. Run `docker compose -f deploy/compose.yaml ps`.
2. Expected: every service shows `healthy` or `running`. No image runs under Rosetta emulation with a warning.

### M-2: the automated suites on the Mac

1. Run `npm test`, then `npm run test:stack`, then `npm run test:lab`, then `npm run test:e2e`.
2. Expected: every test passes. Docker Desktop resolves `host.docker.internal` with no extra setting.

### M-3: a headed browser run

1. Run `npx playwright test --headed tests/e2e/journey.spec.ts`.
2. Watch the portal sign-in, the endpoint form, and the partner site update.
3. Expected: the test passes, and each page renders with no layout fault.

### M-4: Safari's engine

1. Run `npx playwright test --project webkit` after you add a `webkit` project to `playwright.config.ts`.
2. Expected: the portal and site tests pass in WebKit.

### M-5: a Playwright MCP walk-through

The cloud session had no Playwright MCP server, so scripted tests stood in for it.

1. Add the Playwright MCP server to Claude Code on the Mac.
2. Start the services as the [partner portal guide](../src/partner-portal/docs/portal-guide.md) and the [partner BFF guide](../src/partner-bff/docs/bff-guide.md) show.
3. Ask the agent to sign in as `partner-a`, add an endpoint, change a product, and read the partner site.
4. Expected: the agent completes each step through the MCP tools, and the site shows the webhook.

### M-6: the OpenObserve trace view

1. Open `http://127.0.0.1:5080` and sign in with the login from `.env.local`.
2. Open **Traces**, and search for service `partner-bff`.
3. Expected: a trace joins `partner-bff` with `partner-receiver` and `core-api` spans.
4. Search for service `event-relay`. Expected: a trace joins the Kafka produce span from `core-api` with the relay's consume span.

### M-7: keyboard and screen reader

1. Open the portal and a partner site in Safari with VoiceOver on.
2. Move through each page with the Tab key only.
3. Expected: the skip link works, focus stays visible, and VoiceOver reads each alert and each webhook as it arrives.

### M-8: a restart with data kept

1. Run `npm run stack:down`, then `npm run stack:up`.
2. Expected: Svix still holds the partner endpoints, and OpenObserve still holds the earlier traces. `core-api` starts empty, as the north star allows.

## Record the results

Write each result as `pass` or `fail` with a note in a backlog entry, or in the next north star. A failed check becomes a roadmap row.
