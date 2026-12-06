---
title: "ADR 0032: Skip the history checks on a merged build log"
summary: "build-log-check.mjs skips checks 10 and 13 on a log with a Merged: line, so archived logs pass on main."
status: "accepted"
component: "ravintio-north-star"
version: "0.16.0"
---
# ADR-0032 - Skip the history checks on a merged build log

**Skill:** plan
**Feature:** 0000040-archive-log-check
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

All 15 archived logs fail `build-log-check.mjs` on `main` (backlog 0000037). Each finding comes from check 13, which reads git history. The squash replaces the branch commits, so later features' commits look like each phase's first artefact commit. Check 10 reads the same history. The backlog entry named check 6, which passes.

## Decision

- A `- Merged: PR #n (time)` line marks a log as merged.
- On a merged log, checks 10 and 13 skip. The output adds a line that names the skip.
- Every other check still runs on a merged log.
- A test runs the check on every archived log.
- Workflow review check 3 runs the log check on each archived log.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Skip by path under `plan/_archive/` | No marker needed | A run between archive and squash loses the checks | The `Merged:` line comes only after the squash |
| Read the PR's commits through `gh api` | Keeps the checks on archives | Network in a local check, and CI has no token | The check stays offline |
| Bound the history at the next log's first commit | Keeps the checks | Fragile across reruns and renames | More code for a check ship already ran |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | The log check, a test, and the workflow review skill |

## Consequences

**Positive:**
- A clean result on an archive now means the log is sound.

**Negative:**
- Checks 10 and 13 never run on a merged log.

**Risks:**
- The skip hides a real early `Complete`. Ship runs every check before the squash.

## Related ADRs

- ADR-0020 - related-to
- ADR-0027 - related-to

## Supersedes

- None

## Superseded By

- None
