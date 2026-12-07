---
title: "ADR 0018: Keep the local copy in step, name the PR create form, and ignore run files"
summary: "P2 copies pack edits to .claude/, ship writes the PR request with the Write tool, and setup ignores two run files."
status: "accepted"
component: "ravintio-north-star"
version: "0.6.0"
---
# ADR-0018 - Keep the local copy in step, name the PR create form, and ignore run files

**Skill:** plan
**Feature:** 0000014-pack-housekeeping
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

Rule `p0-gate-pack-paths` names `src/ravintio-north-star/`, which this repo lacks. Claude Code runs the skill and hook copies in `.claude/`, and no phase refreshes them. The `merge-guard` hook blocks any command that holds `gh`, `api`, and the guarded word. A PR create call with an inline body failed that way in 0000003. `plan/.run-speed` and `plan/.orchestrator-loaded` have no ignore rule in a fresh clone.

## Decision

- Rule `p0-gate-pack-paths` lists `ravintio-north-star/` and `.claude/`. It adds `src/ravintio-north-star/` only where that folder exists.
- P2 copies each changed pack skill or hook to `.claude/`. P3 diffs the trees.
- Ship writes the PR request file with the Write tool. The create call runs on its own with `--input`.
- The guard message names that create form. The guard match rules stay as they are.
- The pack `.gitignore`, both setup lists, and the repo `.gitignore` gain the two run files.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Rerun setup after each pack edit | Refreshes every file | Rewrites settings and prints a long log | A copy of the changed files is enough |
| Pass PR create calls in the guard | No block | A crafted create call could carry a squash | Weakens a security hook |
| Remove `src/` support from scripts | Fewer stale paths | Breaks the upstream repo layout | Out of scope |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | P0 gate reference, `ravintio-implement`, `ravintio-validate-and-accept`, `ravintio-ship`, `merge-guard.mjs`, setup, `.gitignore` |

## Consequences

**Positive:**
- Hooks and skills run the text a run last shipped.
- Ship raises a PR with no guard block.
- A broad `git add` never stages a run file.

**Negative:**
- P2 gains one copy step for pack edits.

**Risks:**
- A run skips the copy step. The P3 tree diff finds it.

## Related ADRs

- ADR-0015 - depends-on

## Supersedes

- None

## Superseded By

- None
