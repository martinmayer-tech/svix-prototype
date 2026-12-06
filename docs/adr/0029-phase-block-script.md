---
title: "ADR 0029: Write build-log blocks and the Summary from one pack script"
summary: "build-log-phase.mjs writes the header, phase blocks, log lines, and the Summary with real clock reads."
status: "accepted"
component: "ravintio-north-star"
version: "0.14.0"
---
# ADR-0029 - Write build-log blocks and the Summary from one pack script

**Skill:** plan
**Feature:** 0000035-phase-block-script
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

The rules describe the log header, phase blocks, and the Summary in prose (backlog 0000034). The agent wrote scratch helpers for each one, and a new session loses them. `build-log-mark.mjs` covers unit markers only.

## Decision

- Add `scripts/build-log-phase.mjs` with five commands: `init`, `open`, `close`, `line`, and `summary`.
- The script reads the clock and writes each time itself. `RAVINTIO_MARK_CLOCK` sets the time for tests.
- `open` refuses a second open block, so phase blocks never overlap.
- `summary` works out each total from the blocks and closes P4. `build-log-close.mjs` still resets P4 at the squash.
- A refusal exits 2 and changes no file, as in `build-log-mark.mjs`.
- The P0 start, phase invocation, and ship rules name the commands.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `open` and `close` only, as the backlog entry says | Smallest change | The header and Summary stay manual | The same helpers wrote both, and a new session loses them too |
| Add the commands to `build-log-mark.mjs` | One script | Mixes unit markers with phase records | Each script keeps one job |
| A separate script per command | Small files | Five scripts share one parser | More code to keep in step |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | One new script, its test, and four rules |

## Consequences

**Positive:**
- Every run writes the same block with real clock reads.

**Negative:**
- One more script for the agent to learn.

**Risks:**
- The script writes a log the check rejects. A test runs a full script-written log through the check.

## Related ADRs

- ADR-0020 - related-to
- ADR-0027 - related-to

## Supersedes

- None

## Superseded By

- None
