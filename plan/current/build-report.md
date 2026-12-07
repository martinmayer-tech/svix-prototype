## Parallelism

- One agent ran every phase inline at the standard speed. Each unit needed the one before it.

## Self-corrections

- P1: a `git checkout` reverted the reserved ADR counter. Avoidable: never restore a file that a reserve script changed.
- P2: axe refuses pages from `browser.newPage()`. Avoidable: open a context per page in multi-page tests.

## Stops

Stops: none. Rework: none.

## Inherited failures

Inherited failures: none

## Suggestions

- P1: commit the ADR counter in the same step that reserves the id.
