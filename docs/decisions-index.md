# Decisions Index

> This doc lists each decision record in `docs/adr/`.

## All decision records

| ADR | Title | Status |
|-----|-------|--------|
| [ADR-0001](adr/0001-pack-name-and-folder.md) | Pack name and folder | accepted |
| [ADR-0002](adr/0002-one-workflow.md) | One workflow with the north star as entry point | accepted |
| [ADR-0003](adr/0003-north-star-skill.md) | A north-star skill owns the outer loop | accepted |
| [ADR-0004](adr/0004-self-confirmed-p0.md) | The agent confirms its own design | accepted |
| [ADR-0005](adr/0005-agent-decision-records.md) | ADRs name the decider | accepted |
| [ADR-0006](adr/0006-schema-hard-limits.md) | The agent decides additive schema changes | accepted |
| [ADR-0007](adr/0007-agent-squash-merge.md) | The agent squash-merges its own PR | accepted |
| [ADR-0008](adr/0008-session-branches.md) | Feature branches and host session branches | accepted |
| [ADR-0009](adr/0009-exception-stops.md) | Exception stops and the north-star conflict | accepted |
| [ADR-0010](adr/0010-loop-end.md) | Loop end and final report | accepted |
| [ADR-0011](adr/0011-host-pr-footer.md) | Host PR footer on cloud session branches | accepted |
| [ADR-0012](adr/0012-roadmap-context-clear.md) | One-feature roadmap for the context-clear wording | accepted |
| [ADR-0013](adr/0013-context-hygiene-actions.md) | Context hygiene names agent actions only | accepted |
| [ADR-0014](adr/0014-roadmap-review-backlog.md) | Four-feature roadmap for the review backlog | accepted |
| [ADR-0015](adr/0015-ship-step-order.md) | Ship sets the version first and writes post-PR records after the merge | accepted |
| [ADR-0016](adr/0016-deleted-branch-reset.md) | Reset the session branch after the cleanup run | accepted |
| [ADR-0017](adr/0017-check-automation.md) | Read TAP in the baseline script and check docs at the P2 close | accepted |
| [ADR-0018](adr/0018-pack-housekeeping.md) | Keep the local copy in step, name the PR create form, and ignore run files | accepted |
| [ADR-0019](adr/0019-roadmap-open-backlog.md) | Three-feature roadmap for the open backlog | accepted |
| [ADR-0020](adr/0020-run-metrics.md) | Close P4 at the merge time and name the unit in rework markers | accepted |
| [ADR-0021](adr/0021-branch-reset-script.md) | Run the branch reset from one tested script | accepted |
| [ADR-0022](adr/0022-review-skills.md) | Add a workflow review skill and a downloadable north star report | accepted |
| [ADR-0023](adr/0023-roadmap-review-backlog.md) | Four-feature roadmap for the review backlog | accepted |
| [ADR-0024](adr/0024-ci-pack-tests.md) | Run the pack suite in a CI job with a shell glob | accepted |
| [ADR-0025](adr/0025-post-squash-scripts.md) | Run the CI waits and post-squash records from pack scripts | accepted |
| [ADR-0026](adr/0026-host-command-docs.md) | Lead with the REST PR form and name the read route in merge-guard | accepted |
| [ADR-0027](adr/0027-log-fidelity.md) | Record wall clocks in seconds and refuse a same-second GREEN | accepted |
| [ADR-0028](adr/0028-roadmap-open-backlog.md) | Two-feature roadmap for backlog 0000033 and 0000034 | accepted |
| [ADR-0029](adr/0029-phase-block-script.md) | Write build-log blocks and the Summary from one pack script | accepted |
| [ADR-0030](adr/0030-park-rest-api.md) | Raise the park chore PR through the REST API | accepted |
| [ADR-0031](adr/0031-roadmap-review-0000037.md) | Three-feature roadmap for backlog 0000037 to 0000039 | accepted |
| [ADR-0032](adr/0032-archive-log-check.md) | Skip the history checks on a merged build log | accepted |
| [ADR-0033](adr/0033-run-scripts.md) | Start and archive each run from pack scripts | accepted |
| [ADR-0034](adr/0034-park-dry-run.md) | Park dry run | accepted |

## Status key

| Status | Meaning |
|--------|---------|
| proposed | The run that wrote it has not shipped yet |
| accepted | The decision stands |
| superseded | A later ADR replaces it |
