---
title: "Roadmap"
north-star: "plan/north-star.md"
---
# Roadmap

> The agent writes this file from `plan/north-star.md` and keeps it current. The human may read it, reorder rows, or drop rows at any time. The agent reads it again before each feature pick.

## Features

Status takes `planned`, `active`, `shipped`, or `dropped`. The agent picks the first `planned` row in order.

| Order | Feature id | Title | Outcome towards the north star | Status | PR |
|-------|-----------|-------|-------------------------------|--------|----|
| 1 | 0000003-context-clear-wording | Context-clear wording | The context hygiene rules say what the agent does, and never ask the human to clear context | shipped | [#3](https://github.com/martinmayer-tech/svix-prototype/pull/3) |
| 2 | 0000011-ship-step-order | Ship step order | Ship sets the version before the archive and writes post-PR records after the merge (backlog 0000004, 0000006) | shipped | [#6](https://github.com/martinmayer-tech/svix-prototype/pull/6) |
| 3 | 0000012-deleted-branch-reset | Deleted branch reset | The loop recovers when CI has deleted the session branch (backlog 0000002) | shipped | [#7](https://github.com/martinmayer-tech/svix-prototype/pull/7) |
| 4 | 0000013-check-automation | Check automation | The baseline recorder reads node:test output, and P2 runs the docs ship check (backlog 0000005, 0000007) | shipped | [#8](https://github.com/martinmayer-tech/svix-prototype/pull/8) |
| 5 | 0000014-pack-housekeeping | Pack housekeeping | Correct pack paths, a local skill refresh step, a PR guard note, and ignore rules (backlog 0000008, 0000009, 0000010) | shipped | [#9](https://github.com/martinmayer-tech/svix-prototype/pull/9) |
| 6 | 0000020-run-metrics | Run metrics | The P4 block covers the archive and PR, and rework maps to its unit (backlog 0000015, 0000016) | shipped | [#12](https://github.com/martinmayer-tech/svix-prototype/pull/12) |
| 7 | 0000021-lease-push-test | Lease push test | A test drives the branch reset against a local bare remote (backlog 0000017) | shipped | [#13](https://github.com/martinmayer-tech/svix-prototype/pull/13) |
| 8 | 0000022-review-skills | Review skills | A workflow review skill and a downloadable north star report (backlog 0000018, 0000019) | shipped | [#14](https://github.com/martinmayer-tech/svix-prototype/pull/14) |
| 9 | 0000029-ci-pack-tests | CI pack tests | CI runs the pack test suite on every PR (backlog 0000023) | shipped | [#16](https://github.com/martinmayer-tech/svix-prototype/pull/16) |
| 10 | 0000030-post-squash-script | Post-squash script | Pack scripts wait for CI and write the post-squash records (backlog 0000024) | shipped | [#17](https://github.com/martinmayer-tech/svix-prototype/pull/17) |
| 11 | 0000031-host-command-docs | Host command docs | Ship leads with the PR form the host allows, and merge-guard names the read workarounds (backlog 0000025, 0000026) | shipped | [#18](https://github.com/martinmayer-tech/svix-prototype/pull/18) |
| 12 | 0000032-log-fidelity | Log fidelity | Phase times keep seconds, and docs units log a real RED (backlog 0000027, 0000028) | shipped | [#19](https://github.com/martinmayer-tech/svix-prototype/pull/19) |
| 13 | 0000035-phase-block-script | Phase block script | A tested pack script opens and closes each build-log phase block (backlog 0000034) | shipped | [#21](https://github.com/martinmayer-tech/svix-prototype/pull/21) |
| 14 | 0000036-park-rest-api | Park REST API | The park script uses the REST API, with tests (backlog 0000033) | shipped | [#22](https://github.com/martinmayer-tech/svix-prototype/pull/22) |
| 15 | 0000040-archive-log-check | Archive log check | The log check passes archived logs on main (backlog 0000037) | shipped | [#24](https://github.com/martinmayer-tech/svix-prototype/pull/24) |
| 16 | 0000041-run-scripts | Run scripts | Pack scripts run the P0 start and the P4 archive (backlog 0000038) | shipped | [#25](https://github.com/martinmayer-tech/svix-prototype/pull/25) |
| 17 | 0000042-park-dry-run | Park dry run | Park runs live with no PR raised (backlog 0000039) | shipped | [#26](https://github.com/martinmayer-tech/svix-prototype/pull/26) |

## Change log

One line per change to the table after the first commit: `{ISO-8601 time}: {change} ({reason})`.

- 2026-12-05T22:14:12Z: roadmap written from the north star.
- 2026-12-05T22:14:32Z: 0000003-context-clear-wording set to active (first planned row).
- 2026-12-05T22:22:21Z: 0000003-context-clear-wording set to shipped (PR 3 merged).
- 2026-12-05T23:44:15Z: rows 2 to 5 added from the extended north star (ADR-0014).
- 2026-12-05T23:44:50Z: 0000011-ship-step-order set to active (first planned row).
- 2026-12-05T23:51:43Z: 0000011-ship-step-order set to shipped (PR 6 squashed into main).
- 2026-12-05T23:51:55Z: 0000012-deleted-branch-reset set to active (first planned row).
- 2026-12-05T23:56:07Z: 0000012-deleted-branch-reset set to shipped (PR 7 squashed into main).
- 2026-12-05T23:56:21Z: 0000013-check-automation set to active (first planned row).
- 2026-12-06T00:03:29Z: 0000013-check-automation set to shipped (PR 8 squashed into main).
- 2026-12-06T00:04:48Z: 0000014-pack-housekeeping set to active (first planned row).
- 2026-12-06T00:13:18Z: 0000014-pack-housekeeping set to shipped (PR 9 squashed into main).
- 2026-12-06T02:17:45Z: rows 6 to 8 added from the new north star (ADR-0019).
- 2026-12-06T02:18:29Z: 0000020-run-metrics set to active (first planned row).
- 2026-12-06T02:25:42Z: 0000020-run-metrics set to shipped (PR 12 squashed into main).
- 2026-12-06T02:26:01Z: 0000021-lease-push-test set to active (first planned row).
- 2026-12-06T02:31:10Z: 0000021-lease-push-test set to shipped (PR 13 squashed into main).
- 2026-12-06T02:31:38Z: 0000022-review-skills set to active (first planned row).
- 2026-12-06T02:37:17Z: 0000022-review-skills set to shipped (PR 14 squashed into main).
- 2026-12-06T04:07:53Z: rows 9 to 12 added from the new north star (ADR-0023).
- 2026-12-06T04:08:24Z: 0000029-ci-pack-tests set to active (first planned row).
- 2026-12-06T04:17:28Z: 0000029-ci-pack-tests set to shipped (PR 16 squashed into main).
- 2026-12-06T04:17:46Z: 0000030-post-squash-script set to active (first planned row).
- 2026-12-06T04:25:51Z: 0000030-post-squash-script set to shipped (PR 17 squashed into main).
- 2026-12-06T04:26:38Z: 0000031-host-command-docs set to active (first planned row).
- 2026-12-06T04:32:16Z: 0000031-host-command-docs set to shipped (PR 18 squashed into main).
- 2026-12-06T04:32:58Z: 0000032-log-fidelity set to active (first planned row).
- 2026-12-06T04:41:40Z: 0000032-log-fidelity set to shipped (PR 19 squashed into main).
- 2026-12-06T05:27:46Z: rows 13 and 14 added from the new north star (ADR-0028).
- 2026-12-06T05:27:52Z: 0000035-phase-block-script set to active (first planned row).
- 2026-12-06T05:35:21Z: 0000035-phase-block-script set to shipped (PR 21 squashed into main).
- 2026-12-06T05:35:28Z: 0000036-park-rest-api set to active (first planned row).
- 2026-12-06T05:42:52Z: 0000036-park-rest-api set to shipped (PR 22 squashed into main).
- 2026-12-06T09:29:16Z: rows 15 to 17 added from the new north star (ADR-0031).
- 2026-12-06T09:29:38Z: 0000040-archive-log-check set to active (first planned row).
- 2026-12-06T09:34:06Z: 0000040-archive-log-check set to shipped (PR 24 squashed into main).
- 2026-12-06T09:34:58Z: 0000041-run-scripts set to active (first planned row).
- 2026-12-06T09:44:15Z: 0000041-run-scripts set to shipped (PR 25 squashed into main).
- 2026-12-06T09:44:23Z: 0000042-park-dry-run set to active (first planned row).
- 2026-12-06T09:49:58Z: 0000042-park-dry-run set to shipped (PR 26 squashed into main).
