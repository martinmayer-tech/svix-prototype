---
title: "ADR 0001: Pack name and folder"
summary: "The pack takes the product name RAVINTIO North Star and moves to `ravintio-north-star/`."
status: "accepted"
component: "ravintio-north-star"
version: "0.1.0"
---
# ADR-0001 - Pack name and folder

**Skill:** plan
**Feature:** 0000001-ravintio-north-star
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-05

## Context

The human named a third RAVINTIO product beside Framework and Zero. The pack in this repo is a slim copy of RAVINTIO Zero. Every script, hook, skill, and doc names `ravintio-zero/` as a path.

## Decision

The pack takes the product name RAVINTIO North Star and moves to `ravintio-north-star/`.

- Move the pack folder to `ravintio-north-star/` and update every live path reference.
- Keep the `ravintio-` prefix on skill names, so installed skill ids stay stable.
- Keep `ravintio-overrides/` as the override folder name.
- The pack README states its lineage from RAVINTIO Zero 0.189.0.
- `component.yml` takes the id `ravintio-north-star` and restarts at version `0.1.0`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep the folder name `ravintio-zero/` | No path churn | The product name and folder disagree | The human wants a distinct product |
| Rename skills to a `north-star-` prefix | Clear product mark | Breaks every skill reference and hook name | Cost with no gain for the user |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | The pack takes the product name RAVINTIO North Star and moves to `ravintio-north-star/`. |

## Consequences

**Positive:**
- The pack can ship as its own product.
- The folder name matches the product.

**Negative:**
- A large one-off diff across the pack.

**Risks:**
- A missed path reference breaks a hook. P3 scans for the old name and re-runs setup checks.

## Related ADRs

- ADR-0002 - related-to

## Supersedes

- None

## Superseded By

- None
