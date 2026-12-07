# Execution Plan - telemetry

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000002-observability
**Version:** 0.3.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-local-backend.md](requirements/req-001-local-backend.md) | Local OpenObserve backend |
| [req-002-telemetry-package.md](requirements/req-002-telemetry-package.md) | Telemetry package |
| [req-003-core-api-signals.md](requirements/req-003-core-api-signals.md) | core-api signals |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Footprint | Backend memory at rest | Under 512 MiB | `docker stats` in P3 |
| NFR-002 | Resilience | Service start with no backend | Serves requests | `tests/system/telemetry.test.ts` |

## API Summary

No new API. Services send OTLP HTTP to `OTEL_EXPORTER_OTLP_ENDPOINT`.

## Data Model Summary

OpenObserve stores telemetry in its own stream per signal on a local volume.

## Component Interactions

```mermaid
flowchart LR
    A[core-api] -->|OTLP HTTP| O[OpenObserve :5080]
    E[stack-env.mjs] --> F[.env.local]
    F --> C[compose.yaml]
    C --> O
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Backend | new `scripts/stack-env.test.mjs` | U1-backend |
| Package | new `src/telemetry/tests/telemetry.test.ts` | U2-package |
| core-api | new `src/core-api/tests/system/telemetry.test.ts` | U3-core |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/core-api/package.json` | 3219adc | U3-core |
| `src/core-api/src/app.ts` | 3219adc | U3-core |
| `docs/architecture-overview.md` | 3219adc | U4-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-backend | none | `deploy/`, `scripts/`, `.gitignore`, `package.json` | 1 | Standard speed runs one unit at a time | `package.json` |
| U2-package | U1-backend | `src/telemetry/`, `package-lock.json` | 2 | Needs the env names | `package-lock.json` |
| U3-core | U2-package | `src/core-api/` | 3 | Needs the package | `src/core-api/` |
| U4-docs | U3-core | `src/telemetry/component.yml`, `src/core-api/component.yml`, `docs/` | 4 | Docs describe the finished change | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The standard `OTEL_*` variables configure the exporters | The package reads its own variables |

## Open Questions

None. ADR-0004 settles the choices.
