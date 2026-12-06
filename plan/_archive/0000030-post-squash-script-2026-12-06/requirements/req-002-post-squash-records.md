---
title: "Requirement: REQ-002 - Post-squash records script"
summary: "A script writes the shipped row, the CI and Merged markers, the changelog link, and the P4 close."
status: "active"
version: "0.11.0"
---
# Requirement: REQ-002 - Post-squash records script

**Skill:** [plan](../../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000030-post-squash-script
**Source:** US-002 (backlog 0000024)
**Priority:** must-have

## User Story

As the human, I see post-squash records at the squash time, so that the metrics match GitHub.

## Functional Requirements
- `scripts/post-squash.mjs <feature-id> <pr> <sha> --repo <owner/repo>` reads the PR `closed_at` and the head runs first.
- It sets the roadmap row to `shipped` with the PR link, and adds a change-log line.
- It appends `CI duration:` from the earliest run, and `Merged:` at `closed_at`, to the archived build log.
- It sets the changelog `**PR:**` field, and runs `build-log-close.mjs` at `closed_at`.
- On a bad input, a missing file, a row that is not `active`, or a failed read, it exits 2 and writes nothing.

## Acceptance Criteria
- [ ] AC-3: Records
  - Given a fixture repo and fake API output
  - When `post-squash.mjs` runs
  - Then it writes the five records, with `Merged:` at `closed_at`
- [ ] AC-4: Refusal
  - Given a bad input, a row that is not `active`, or a failed read
  - When `post-squash.mjs` runs
  - Then it exits 2 and changes no file

## Dependencies
- None.
