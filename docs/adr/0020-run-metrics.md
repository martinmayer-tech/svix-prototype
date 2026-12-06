---
title: "ADR 0020: Close P4 at the merge time and name the unit in rework markers"
summary: "A script closes the P4 block after the squash. A Rework line may name its unit for the dispatch table."
status: "accepted"
component: "ravintio-north-star"
version: "0.7.0"
---
# ADR-0020 - Close P4 at the merge time and name the unit in rework markers

**Skill:** plan
**Feature:** 0000020-run-metrics
**Component:** ravintio-north-star
**Decided by:** agent
**Date:** 2026-12-06

## Context

Ship Step 3 closes the P4 block before the archive, the PR, and CI. In 0000013 and 0000014 the P4 time read 0 minutes. `workflow-metrics.mjs` maps a rework by REQ id, but unit names hold no REQ id. So every rework counts as unclassified.

## Decision

- Ship Step 3 keeps its provisional P4 time, so `build-log-check.mjs` passes before the archive.
- After the squash, north-star Step 5 runs `build-log-close.mjs` with the merge time. It rewrites the P4 `End`, P4 `Wall clock`, and `Total wall clock`, and appends a `P4 closed:` line.
- A `Rework:` line may name its unit: `Rework: REQ-{nnn} ({unit}): {reason}`. The metrics map it to that unit's last classified `Done:` line.
- A marker with no unit keeps the REQ-id rule.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Leave P4 open until the squash | One write | `build-log-check.mjs` fails on a blank `End` before the archive | Breaks a ship gate |
| Map REQ ids to units from the execution plan | No marker change | The plan names units, not REQ ids, per row | Needs a new plan column |
| Map a rework to the last classified `Done:` line | No marker change | P3 rework follows every `Done:` line | Wrong class |

## Affected Components

| Component | Impact |
|-----------|--------|
| ravintio-north-star | New close script, `workflow-metrics.mjs`, north-star Step 5, ship Step 3, implement, validate, governance standard |

## Consequences

**Positive:**
- The build report shows the full P4 time and a classified rework.

**Negative:**
- The post-squash commit edits one more set of rows.

**Risks:**
- The rewrite breaks the build-log check. A test runs the check on a closed log.

## Related ADRs

- ADR-0015 - extends

## Supersedes

- None

## Superseded By

- None
