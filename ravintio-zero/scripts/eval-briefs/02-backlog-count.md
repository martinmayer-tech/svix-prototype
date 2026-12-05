# Brief: Backlog count

## Problem

A maintainer cannot see how many backlog entries are open without opening the index and counting rows.

## User story

As a maintainer, I run one script, so that I see the number of open backlog entries.

## Acceptance criteria

- The script `ravintio-zero/scripts/backlog-count.mjs` prints the number of folders under `plan/backlog/` whose `entry.md` has the status `open`.
- A folder with another status, or with no `entry.md`, does not count.
- A repo with no `plan/backlog/` folder prints 0 and exits 0.
- The script uses no package and no network.
