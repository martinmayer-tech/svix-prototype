---
title: "Requirement: REQ-003 - Partner site"
summary: "The site shows the partner's name, summary, product mirror, and webhook feed, and refreshes every two seconds."
status: "active"
version: "0.7.0"
---
# Requirement: REQ-003 - Partner site

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000006-partner-bff-site
**Source:** US-001 (roadmap row 6)
**Priority:** must-have

## User Story

As a partner, I watch webhooks arrive and my catalogue change.

## Functional Requirements
- The BFF serves `index.html`, `site.css`, and `app.js` from `@svix-prototype/partner-site` at `/`.
- The script builds every element with DOM calls and `textContent`.
- A 502 from the BFF shows an alert. A live region announces new webhooks.
- The BFF sends a CSP with `script-src`, `style-src`, and `connect-src` set to `'self'`.

## Acceptance Criteria
- [ ] AC-3: Site
  - Given a BFF with a fake receiver
  - When a test loads `/` and the site files
  - Then the BFF serves each file with the CSP, and markup in a product name stays text

## Dependencies
- REQ-001, REQ-002.
