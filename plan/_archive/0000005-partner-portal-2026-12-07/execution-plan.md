# Execution Plan - partner-portal

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000005-partner-portal
**Version:** 0.6.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-portal-access.md](requirements/req-001-portal-access.md) | Portal sign-in and CSRF |
| [req-002-endpoint-management.md](requirements/req-002-endpoint-management.md) | Endpoint management |
| [req-003-event-type-catalogue.md](requirements/req-003-event-type-catalogue.md) | Event type catalogue |
| [req-004-portal-e2e.md](requirements/req-004-portal-e2e.md) | Portal end to end |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Latency | Page load on a warm stack | Under 500 ms | `tests/e2e/portal.spec.ts` |
| NFR-002 | Accessibility | Serious or critical axe issues | 0 | `tests/e2e/portal.spec.ts` |

## API Summary

Portal pages: `/login`, `/logout`, `/endpoints`, `/endpoints/new`, `/endpoints/:id`, `/endpoints/:id/delete`, and `/event-types`. Svix calls: `application.getOrCreate`, endpoint list, create, get, `getSecret`, `setHeaders`, and delete, `messageAttempt.listByEndpoint`, and `eventType.list`.

## Data Model Summary

The portal stores no data. Svix holds the endpoints. The session cookie holds the partner id and expiry.

## Component Interactions

```mermaid
flowchart LR
    B[Partner browser] -->|HTML forms| P[partner-portal]
    P -->|svix SDK| S[Svix server]
    S -->|signed webhooks| R[partner-receiver]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Portal | new `src/partner-portal/tests/system/portal.test.ts` | U1-access |
| Endpoints | new `src/partner-portal/tests/system/endpoints.test.ts` | U2-endpoints |
| E2E | new `tests/e2e/portal.spec.ts` | U3-e2e |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `scripts/stack-env.mjs` | b1b4442 | U1-access |
| `.github/workflows/ravintio.yml` | b1b4442 | U3-e2e |
| `tests/stack/stack.ts` | b1b4442 | U3-e2e |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-access | none | `src/partner-portal/`, `scripts/`, `package-lock.json` | 1 | Standard speed runs one unit at a time | `package-lock.json` |
| U2-endpoints | U1-access | `src/partner-portal/` | 2 | Needs the session | none |
| U3-e2e | U2-endpoints | `tests/`, `playwright.config.ts`, `.github/workflows/ravintio.yml`, `package.json`, `.gitignore`, `tsconfig.json` | 3 | Needs the portal | `package.json` |
| U4-docs | U3-e2e | `src/partner-portal/component.yml`, `src/partner-portal/docs/`, `docs/`, `README.md` | 4 | Docs describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Two seeded partners are enough | A later feature adds sign-up |

## Open Questions

None. ADR-0007 settles the choices.
