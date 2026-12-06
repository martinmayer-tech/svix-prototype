# Feature Brief - Review skills

## Business Goal

Two reports for the human have no skill: the post-run workflow review and the downloadable north star report. The agent wrote each by hand, so the sources and sections can drift between runs.

## Features

- F-001 (backlog 0000018): a new `ravintio-workflow-review` skill. It names its sources and checks, files one backlog entry per gap, and writes a report from `templates/workflow-review.template.md`.
- F-002 (backlog 0000019): a new `templates/north-star-review-report.template.md`. North-star Step 6 writes the downloadable report from it and offers the file.

## Waves

One wave.

## Target Architecture

### Components

- `ravintio-north-star`: a new skill, two new templates, and north-star Step 6.

### Data Ownership

No data changes.

### Integration Points

None.

## Stack

Markdown skills and templates, `node:test`.

## Scope Boundaries

### In Scope

- The skill, both templates, and the Step 6 text.
- The skill lists in `component.yml` and `pipeline-reference.md`.

### Out of Scope

- A script that fills the templates. The agent fills them from the sources.

### Deferred

Nothing deferred.

## Non-Functional Requirements

- 0 new suite failures against the baseline.

## Constraints and Assumptions

### Constraints

- None from the north star.

### Assumptions

- Claude Code loads a skill from any folder under `.claude/skills/`. If wrong, the human can't call it by name.

## Scenario Paths

1. Happy path: the human asks for a workflow review. The agent loads the skill, files entries, and offers the report.
2. First-run path: a repo with one archived run reviews that run only.
3. Error path: a source is missing. The report lists it under gaps and makes no number up.
4. Cross-session continuity: the report and the entries land in git, so a later session reads them.

## Acceptance Criteria

- AC-1: `ravintio-workflow-review` has front matter, names its sources and checks, and files entries with `reserve-id.mjs`.
- AC-2: `templates/workflow-review.template.md` holds the report sections the skill names.
- AC-3: `templates/north-star-review-report.template.md` holds the downloadable report sections.
- AC-4: North-star Step 6 writes the downloadable report from that template and offers it.
