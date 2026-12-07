# Changelog (0000035-phase-block-script, 06 DEC 2026)

**Feature:** Phase block script
**Version:** 0.14.0
**PR:** [#21](https://github.com/martinmayer-tech/svix-prototype/pull/21)

## What changed

- New `scripts/build-log-phase.mjs` with `init`, `open`, `close`, `line`, and `summary`. It reads the clock and writes each time itself.
- `open` refuses a second open block. `summary` closes P4 and works out each Summary total from the blocks.
- Each refusal exits 2 and changes no file. `RAVINTIO_MARK_CLOCK` sets the time for tests.
- Rules `p0-start-build-log`, `phase-build-log-first`, `phase-close-block`, and ship Step 3 name the commands.
- The architecture overview names the script. ADR-0028 records the roadmap, and ADR-0029 records the choices.

## Why

- Backlog 0000034: the agent wrote each phase block from a scratch helper that a new session loses.

## Deviations

- The backlog entry asked for `open`, `close`, and `line`. The script also has `init` and `summary`, because scratch helpers wrote the header and the Summary too. ADR-0029 records the choice.
- P0 and P1 of this run used the scratch helper, because the script did not exist yet. The script wrote the log from U1 onwards.

## Validation results

- Pack suite: 142 of 142 pass in a clean clone.
- The script closed P2, opened P3, and refused a live `open 4` with P3 open.
- Security review: no finding.

## Skipped phases

None
