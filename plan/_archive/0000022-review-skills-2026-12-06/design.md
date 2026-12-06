# Design - 0000022-review-skills

## Feature
- Problem: the workflow review and the downloadable north star report have no skill or template.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds eight runs.
- Feature ID: 0000022-review-skills
- Discovery: see `plan/current/discovery.md`.
- Track: light.

## Product Layer
- User story US-001: As the human, I ask for a workflow review and get the same checks each time, so that no gap slips past.
- User story US-002: As the human, I get a downloadable north star report at loop end, so that I can share the result.
- Expected behaviour: see AC-1 to AC-4 in the feature brief.
- Acceptance check: AC-1 to AC-4.
- Version: 0.8.0 to 0.9.0, a minor bump.

## Architecture Layer
- Latency, availability, scalability: not applicable.
- Security: the reports hold no credentials and no colleague names. Data classification: internal.
- Observability: the review logs each filed entry id.

## Engineering Layer
- Stack: Markdown, `node:test`. No new dependencies.
- Components: `ravintio-north-star` only.
- Skill: `skills/ravintio-workflow-review/SKILL.md`. It runs outside a feature, with the `Supervise:` prefix.
- Templates: `templates/workflow-review.template.md` and `templates/north-star-review-report.template.md`.
- Step 6: a new item writes `north-star-{goal-slug}-report.md` to the scratchpad and offers it. The repo record stays in `plan/north-star-report.md`.

## Component Paths
- ravintio-north-star/
- .claude/
- plan/
- docs/
- product.yml

## Scope
- In: F-001 and F-002 in the brief.
- Out: a script that fills the templates.
- Deferred: nothing.

## Assumptions
- Claude Code loads any folder under `.claude/skills/`. Impact if wrong: the human can't call the skill by name.

## Risks
- A report makes a number up. Likelihood low, impact medium. Mitigation: both templates say to source each number and to write `not recorded` instead.

## Dependencies
- Upstream: none.
- Downstream: each later review and loop end.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 06 DEC 2026 @ 02:32 AM UTC
