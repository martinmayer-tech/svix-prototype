# Execution Plan - svix-lab

> Every requirement must be traceable to a user story or acceptance criterion.

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000010-svix-signatures
**Version:** 0.11.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| None | plan | No inbox skill applies |

## Functional Requirements Directory

Each file follows the [Requirement Template](../../ravintio-north-star/templates/requirement.template.md).

| File | Requirement |
|------|------------|
| [req-001-capture.md](requirements/req-001-capture.md) | Capture server |
| [req-002-scheme.md](requirements/req-002-scheme.md) | Headers and HMAC |
| [req-003-secrets.md](requirements/req-003-secrets.md) | Secrets and rotation |
| [req-004-asymmetric.md](requirements/req-004-asymmetric.md) | Asymmetric signatures |
| [req-005-sdk.md](requirements/req-005-sdk.md) | SDK checks |
| [req-006-citations.md](requirements/req-006-citations.md) | Knowledge and quiz |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-001 | Duration | All experiments | Under 60 s | `npm run test:lab` |
| NFR-002 | Secrets | Secrets in test output | 0 | `src/svix-lab/experiments/signatures.test.ts` |

## API Summary

No API change.

## Data Model Summary

No data change.

## Component Interactions

```mermaid
flowchart LR
    E[Experiment] -->|create endpoint, send message| SV[Svix]
    SV -->|signed POST| C[Capture server]
    E -->|HMAC, Ed25519, SDK| C
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Harness | `src/svix-lab/src/harness.ts` | U1-capture |
| Experiments | new `src/svix-lab/experiments/signatures.test.ts` | U2-signatures |
| Knowledge | `src/svix-lab/docs/knowledge/`, `src/svix-lab/quiz/bank.json` | U3-knowledge |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| `src/svix-lab/src/harness.ts` | d32e56e | U1-capture |

## Concurrency plan

The run speed is `standard`, so one agent runs the units in order.

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1-capture | none | `src/svix-lab/src/`, `src/svix-lab/tests/`, `src/svix-lab/package.json`, `package-lock.json` | 1 | Standard speed runs one unit at a time | `package-lock.json` |
| U2-signatures | U1-capture | `src/svix-lab/experiments/` | 2 | Needs the capture server | none |
| U3-knowledge | U2-signatures | `src/svix-lab/docs/`, `src/svix-lab/quiz/`, `src/svix-lab/component.yml`, `README.md`, `docs/` | 3 | Cites the experiments | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-001 | Svix reaches the host through `host.docker.internal` | The capture tests fail and name the cause |

## Open Questions

None. ADR-0013 settles the choices.
