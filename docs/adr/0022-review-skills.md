---
title: "ADR 0022: Add a workflow review skill and a downloadable north star report"
summary: "A new skill reviews runs against the pack rules. North-star Step 6 writes a downloadable report from a new template."
status: "accepted"
component: "ravintio-north-star"
version: "0.9.0"
---
# ADR-0022 - Add a workflow review skill and a downloadable north star report

**Skill:** plan
**Feature:** 0000022-review-skills
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

The human asked twice for a report the pack doesn't define: a workflow review after 0000003, and a downloadable north star report. The agent wrote both by hand from the archives.

## Decision

- A new `ravintio-workflow-review` skill names its sources, its checks, and its output. It files one backlog entry per gap and writes the report from `templates/workflow-review.template.md`.
- A new `templates/north-star-review-report.template.md` holds the downloadable report.
- North-star Step 6 writes that report and offers it. `plan/north-star-report.md` stays the repo record.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| A separate skill for the north star report | Callable on its own | It runs only at loop end, where Step 6 already reads the same sources | A Step 6 item is enough |
| A script that fills both templates | Exact numbers | Departures and findings need judgement | Templates with sourcing rules suffice |
| Extend `north-star-report.template.md` | One template | The repo record and the shared report serve different readers | Keeps the record short |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | New skill, two templates, north-star Step 6 |

## Consequences

**Positive:**
- Each review checks the same sources and files entries the same way.
- Each loop end offers the human a shareable report.

**Negative:**
- The pack gains one skill and two templates to maintain.

**Risks:**
- A report makes a number up. Both templates require a source or `not recorded`.

## Related ADRs

- ADR-0019 - depends-on

## Supersedes

- None

## Superseded By

- None
