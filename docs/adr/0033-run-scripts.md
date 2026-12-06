---
title: "ADR 0033: Start and archive each run from pack scripts"
summary: "run-start.mjs opens the P0 block before the baseline. run-archive.mjs writes the build report table from the log and archives the run."
status: "accepted"
component: "ravintio-north-star"
version: "0.17.0"
---
# ADR-0033 - Start and archive each run from pack scripts

**Skill:** plan
**Feature:** 0000041-run-scripts
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

In each run, the agent sets the roadmap row, writes the sentinels, archives the run, and types the build report table by hand (backlog 0000038). The P0 rules start the baseline before the P0 block opens, so a short P0 reads 1 second in 0000040. The 0000035 report shows P4 at 6 seconds, and its closed log shows 60.

## Decision

- `run-start.mjs` sets the row, writes the sentinels, runs `build-log-phase.mjs init` and `open 0`, and prints the baseline command. The baseline now runs after the P0 block opens.
- `run-archive.mjs` checks the log, writes the build report from the log and the agent's sections, archives the run, and removes the sentinels.
- The agent writes the report prose in `plan/current/build-report.md` before the archive. The script adds the title, run speed, phase table, and metrics.
- Neither script runs a git write. Each prints the literal paths to commit, so `block-forced-add` never sees a variable.
- A refusal exits 2 and changes no file.
- The archive compares the copied file list with the source before it deletes `plan/current/`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Scripts that also commit | One command per step | A script commit hides the message from the commit standards review | The agent keeps the commits |
| Run the baseline inside `run-start.mjs` | One command | A long suite blocks the start | The rule runs a long suite in the background |
| Generate the whole report | No agent prose | Self-corrections and suggestions need judgement | The agent writes those sections |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | Two new scripts, their tests, the P0 start reference, the ship skill, and the build-log template |

## Consequences

**Positive:**
- Every run starts and archives the same way, and the report table matches the log.

**Negative:**
- Two more scripts for the agent to learn.

**Risks:**
- A partial copy before the delete. The file list compare guards it.

## Related ADRs

- ADR-0029 - related-to
- ADR-0032 - related-to

## Supersedes

- None

## Superseded By

- None
