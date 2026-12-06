---
title: "Requirement: REQ-002 - merge-guard names the read route"
summary: "The block message and the hook standard name the Grep tool and a read on its own."
status: "active"
version: "0.12.0"
---
# Requirement: REQ-002 - merge-guard names the read route

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000031-host-command-docs
**Source:** US-002 (backlog 0000026)
**Priority:** must-have

## User Story

As the human, I see the agent search and read without a hook block, so that no block breaks a log write.

## Functional Requirements
- The `merge-guard` block message names the Grep tool for a search.
- It says to run each read on its own, apart from any log write.
- Rule `ob-hook-merge-guard` in `hook-enforcement.md` says the same.
- The allow and block lists in `tests/merge-guard.test.mjs` pass unchanged.

## Acceptance Criteria
- [ ] AC-3: Block message
  - Given a command the hook blocks
  - When `merge-guard` runs
  - Then the message names the Grep tool and a read on its own
- [ ] AC-4: Standard
  - Given `hook-enforcement.md`
  - When a reader opens rule `ob-hook-merge-guard`
  - Then it names the Grep tool and a read on its own

## Dependencies
- None.
