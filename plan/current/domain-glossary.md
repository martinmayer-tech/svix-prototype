---
title: "Domain Glossary - ravintio-north-star"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.1.0"
---
# Domain Glossary - ravintio-north-star

**Skill:** [plan](../../ravintio-zero/skills/ravintio-plan/SKILL.md)
**Feature:** 0000001-ravintio-north-star
**Version:** 0.1.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| North star | The human's loose goal for a repo, in `plan/north-star.md`. It holds a goal, limits, a quality bar, and a status. | goal | ravintio-north-star |
| Roadmap | The agent's ordered list of features that reach the north star, in `plan/roadmap.md` | none | ravintio-north-star |
| Loop | The outer cycle: pick a roadmap feature, run P0 to P4, merge, then pick again | outer loop | ravintio-north-star |
| Agent confirmation | The design confirmation line the agent writes after its self-check against the north star | self-confirmation | ravintio-north-star |
| Self-check | The P0 step where the agent answers each discovery gap from the north star, prior ADRs, and good practice | none | ravintio-north-star |
| North-star conflict | An exception stop. A feature would break a north-star limit, or the north star can't settle a choice that is hard to reverse. | none | ravintio-north-star |
| Exception stop | A condition that halts the loop and asks the human to decide | stop, Blocked | ravintio-north-star |
| Allowed merge shape | One of the two exact squash-merge commands that `merge-guard` lets through | none | ravintio-north-star |
| Session branch | The one branch a host session may push to, named `claude/*` or `ccr-*` | host branch | ravintio-north-star |
| Final report | `plan/north-star-report.md`, written when the roadmap ends | none | ravintio-north-star |
| Decided by | The ADR field that names the decider, `agent` or `human` | none | ravintio-north-star |
