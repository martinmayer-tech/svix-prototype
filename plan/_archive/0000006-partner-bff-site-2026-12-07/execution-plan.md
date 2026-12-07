# Execution Plan - partner-bff

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-partner-bff-site
**Version:** 0.7.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-bff-feed.md](requirements/req-001-bff-feed.md) | BFF feed and summary |
| [req-002-bff-mirror.md](requirements/req-002-bff-mirror.md) | Product mirror and sync |
| [req-003-partner-site.md](requirements/req-003-partner-site.md) | Partner site |
| [req-004-partner-site-e2e.md](requirements/req-004-partner-site-e2e.md) | Partner sites end to end |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Latency | BFF call on a warm stack with 100 webhooks | Under 300 ms | `src/partner-bff/tests/system/mirror.test.ts` |
| NFR-002 | Accessibility | Serious or critical axe issues | 0 | `tests/e2e/partner-site.spec.ts` |

## API Summary

BFF: `GET /api/partner`, `/api/feed`, `/api/products`, `/api/summary`, `/health`, and the site files at `/`. Upstream: receiver `GET /v1/webhooks` and core API `GET /v1/products/{id}`.

## Data Model Summary

The BFF stores no data. The receiver holds the webhooks. `core-api` holds the products.

## Component Interactions

```mermaid
flowchart LR
    B[Partner browser] -->|fetch /api| F[partner-bff]
    F -->|GET /v1/webhooks| R[partner-receiver]
    F -->|GET /v1/products/id| A[core-api]
    S[Svix server] -->|signed webhooks| R
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| BFF | new `src/partner-bff/tests/system/*.test.ts` | U1-bff, U2-mirror |
| Site | new `src/partner-bff/tests/system/site.test.ts` | U3-site |
| E2E | new `tests/e2e/partner-site.spec.ts` | U4-e2e |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/partner-receiver/src/app.ts` | f465bcb | U1-bff |
| `src/core-api/src/events/schemas.ts` | f465bcb | U2-mirror |
| `tests/e2e/portal.spec.ts` | f465bcb | U4-e2e |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-bff | none | `src/partner-bff/`, `package-lock.json` | 1 | Standard speed runs one unit at a time | `package-lock.json` |
| U2-mirror | U1-bff | `src/partner-bff/` | 2 | Needs the feed reader | none |
| U3-site | U2-mirror | `src/partner-site/`, `src/partner-bff/`, `package-lock.json` | 3 | Needs the API | `package-lock.json` |
| U4-e2e | U3-site | `tests/`, `.github/workflows/ravintio.yml` | 4 | Needs the site | none |
| U5-docs | U4-e2e | `src/partner-bff/component.yml`, `src/partner-site/component.yml`, their `docs/`, `docs/`, `README.md` | 5 | Docs describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The partner site needs no sign-in in the prototype | A later feature adds one |

## Open Questions

None. ADR-0008 settles the choices.
