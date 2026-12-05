# Changelog (0000003-context-clear-wording, 05 DEC 2026)

**Feature:** Context-clear wording
**Version:** 0.2.0
**PR:** [#3](https://github.com/martinmayer-tech/svix-prototype/pull/3)

## What changed

- Rule `orc-context-bookends` names actions the agent can take. At discovery start and after ship, the agent commits every artifact and continues.
- The rule states that the agent never asks the human to clear context and never waits for a clear.
- Rule `phase-context-clear` tells the agent to commit every artifact at a phase end with a large context.
- P0 start step 1 and the orchestrator Pack Index row say "context hygiene", not "clear".
- `tests/gates.test.mjs` gains a test for the new wording.
- `component.yml` records the context exception. The version moves to 0.2.0.
- ADR-0012 records the roadmap split. ADR-0013 records the wording choice.

## Why

The old rule told the agent to issue `/clear` or to compact. Only the human or the host can do either. A prompt to the human would break the north-star loop's one-question rule.

## Deviations

None.

## Validation results

- Pack suite: 84 of 84 pass in a clean clone.
- The new test fails on the old wording and passes on the new wording.
- Security review: one low finding, mitigated.

## Skipped phases

None
