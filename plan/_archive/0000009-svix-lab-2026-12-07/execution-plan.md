# Execution Plan - svix-lab

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000009-svix-lab
**Version:** 0.10.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-harness.md](requirements/req-001-harness.md) | Lab harness |
| [req-002-api-surface.md](requirements/req-002-api-surface.md) | API surface |
| [req-003-auth.md](requirements/req-003-auth.md) | Auth tokens |
| [req-004-applications.md](requirements/req-004-applications.md) | Applications |
| [req-005-citations.md](requirements/req-005-citations.md) | Knowledge base and quiz bank |
| [req-006-ci.md](requirements/req-006-ci.md) | Lab in CI |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Duration | All experiments on the stack | Under 60 s | `npm run test:lab` |
| NFR-002 | Secrets | Tokens in test output | 0 | `src/svix-lab/experiments/auth.test.ts` |

## API Summary

No API change. The lab calls the Svix API.

## Data Model Summary

`svix-lab` owns its quiz bank and knowledge base files. The experiments create and delete Svix apps.

## Component Interactions

```mermaid
flowchart LR
    E[Experiments E-001..E-018] -->|raw calls| SV[Svix server]
    E -->|docker compose exec| CLI[svix-server CLI]
    K[Knowledge base] -->|cites| E
    Q[Quiz bank] -->|cites| E
    U[bank.test.ts] -->|checks| K & Q
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Harness | new `src/svix-lab/src/harness.ts` | U1-harness |
| Experiments | new `src/svix-lab/experiments/*.test.ts` | U2-experiments |
| Citations | new `src/svix-lab/tests/bank.test.ts` | U3-bank |
| CI and docs | `.github/workflows/ravintio.yml`, `package.json` | U4-ci-docs |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `tests/stack/stack.ts` | 2b9b108 | U1-harness |
| `scripts/stack-env.mjs` | 2b9b108 | U1-harness |
| `.github/workflows/ravintio.yml` | 2b9b108 | U4-ci-docs |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-harness | none | `src/svix-lab/`, `package-lock.json` | 1 | Standard speed runs one unit at a time | `package-lock.json` |
| U2-experiments | U1-harness | `src/svix-lab/experiments/` | 2 | Needs the harness | none |
| U3-bank | U2-experiments | `src/svix-lab/docs/`, `src/svix-lab/quiz/`, `src/svix-lab/tests/` | 3 | Cites the experiments | none |
| U4-ci-docs | U3-bank | `package.json`, `.github/workflows/`, `README.md`, `docs/`, `src/svix-lab/component.yml` | 4 | Docs describe the finished lab | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | The Svix image stays at 1.105.0 | The experiments show what moved |

## Open Questions

None. ADR-0012 settles the choices.
