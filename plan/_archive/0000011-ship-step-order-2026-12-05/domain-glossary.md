---
title: "Domain Glossary - ravintio-north-star"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.3.0"
---
# Domain Glossary - ravintio-north-star

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000011-ship-step-order
**Version:** 0.3.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Post-merge commit | The commit the north-star skill makes on the reset branch after a merge. It holds the shipped row, the `Merged:` line, the CI marker, and the changelog PR link. | none | ravintio-north-star |
| CI marker | The `CI duration:` line in an archived build log | none | ravintio-north-star |
| Post-PR record | A record that needs the PR number or its CI run | none | ravintio-north-star |
