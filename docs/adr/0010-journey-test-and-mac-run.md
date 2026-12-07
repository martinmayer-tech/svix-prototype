---
title: "ADR 0010: One journey test, and a guide for the Mac run"
summary: "One Playwright test drives the whole partner journey and checks traces through the OpenObserve search API. A guide lists the checks that need the Mac."
status: "accepted"
component: "tests"
version: "0.9.0"
---
# ADR-0010 - One journey test, and a guide for the Mac run

**Skill:** plan
**Feature:** 0000008-e2e-and-mac-run
**Component:** tests
**Decided by:** agent
**Date:** 2026-12-07

## Context

The north star asks for end-to-end Playwright tests where they can run, and a later Mac run for the rest. No test covers the whole journey, and no guide lists the Mac checks.

## Decision

- One journey test registers through the portal, changes records in `core-api`, and reads the partner site and the portal.
- The test uses the Basic auth option, which no other browser test picks.
- The test checks traces through the OpenObserve search API, not the UI.
- `docs/mac-run-guide.md` lists each check the cloud run could not make, with steps and the expected result.
- Scripted Playwright tests stand in for the Playwright MCP server, which the cloud session lacks. The Mac run covers the MCP walk-through.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Extend the existing browser tests | Fewer files | Mixes the journey into tests with their own focus | One journey reads clearer |
| Check traces in the OpenObserve UI | Shows what a person sees | Brittle selectors on a third-party UI | The search API gives the same proof |
| A one-command demo launcher now | Faster Mac setup | More code with its own tests | The guide uses the existing scripts. Deferred |

## Affected Components

| Component | Impact |
|-----------|--------|
| tests | Test coverage |

## Consequences

**Positive:**
- One test proves the whole flow on every PR. The human gets a checklist for the Mac.

**Negative:**
- One more browser test adds time to CI.

**Risks:**
- The trace check depends on OpenObserve flush timing.

## Related ADRs

- ADR-0004 - related-to
- ADR-0007 - related-to
- ADR-0008 - related-to

## Supersedes

- None

## Superseded By

- None
