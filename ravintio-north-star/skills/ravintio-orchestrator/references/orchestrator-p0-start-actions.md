# Orchestrator reference: fresh P0 start

> Read this file when you start a fresh P0, before the first coaching question. The orchestrator `SKILL.md` points here from its Pack Index.

### Discovery Start Actions

Perform in order, before coaching begins:

1. <!-- rule: p0-start-context-reset --> **Context reset** (fresh starts only): apply the Context Hygiene procedure.

2. <!-- rule: p0-start-preflight --> **Pre-flight** (fresh starts only): run `git branch --show-current` and report it. Ask whether the human merged the previous PRs and main is up to date. Offer `git checkout main`, then `git checkout -b feat/{feature-id}`, or `hotfix/{feature-id}` for a fix (use `pending` until the human confirms the id).

3. <!-- rule: p0-start-baseline --> **Start the baseline run first**, before any step that writes a P0 artifact. On the base commit, run the command that `node ravintio-north-star/scripts/baseline-command.mjs` prints, in a clean clone. If it exits 3, `product.yml` has no `baselineCommand`. Ask the human for the repo's test command and write it to that key. A repo with no tests yet uses `baselineCommand: "true"` until P2 adds a suite, and the build log records `Baseline: no suite yet`. Run it as `node ravintio-north-star/scripts/clean-clone-test.mjs -- sh -c "{command}"`. If the script exits 1, note the reason in the build log and run the command in the working tree instead. Save its output outside the repo. Start a long suite in the background and keep going. Log the start time and the output path in the build log once step 6 creates it. Record the baseline once the run ends and before P3 starts. Run `node ravintio-north-star/scripts/baseline-failures.mjs record {output}` to write `plan/current/baseline-failures.md`. `record` exits 2 if the output lacks the `Failed suites:` and `Feature suites:` lines of the pack runner. Then write the file by hand. Put one failing suite or test file per line under `# Baseline failures`, or write `None.`. Commit the file on its own. If the suite cannot run, write the file with `None.` and note the reason in the build log. P3 compares against this file.
   - Start the run with a background `timeout` of 7200000. A background command stops after 10 minutes by default.
   - Wait for the suite on its end marker or on the process id that the launch returned. End the command with `; echo done` so the output file holds an end marker. Never wait with `pgrep -f`, because the pattern also matches the shell that runs the loop.
   - Run the suite as the background command itself. The harness wakes the step when the command exits, so no wait can expire. Never run it in a subshell that you send to the background, because the call then ends at once.
   - A Monitor expires after 10 minutes with no event, also in persistent mode. If you watch the end marker with a Monitor, re-arm it on the same marker until the suite ends.

4. <!-- rule: p0-start-stale-run-mode --> **Stale run-mode** (fresh starts only): if `plan/.run-mode` exists with no `plan/current/` artifacts, it is stale from an incomplete ship. Warn, delete it, continue.

5. <!-- rule: p0-start-sentinel --> **Write the sentinel**: `plan/.orchestrator-active` containing the feature-id (or `pending`). Update once confirmed. Include in the discovery commit.
   - Write the sentinel in a call of its own, before any `plan/` artifact. The `gate-write` hook checks the sentinel before a command runs, so it blocks a command that also writes an artifact.
   - Write `design.md` in a call of its own before any write outside `plan/` and `docs/`. The `gate-write` hook blocks those writes while no design exists.
   - Write each path from the repo root, never a bare name after `cd`. The hook resolves a bare name against the call's folder, so it reads the name as a path outside the design.

6. <!-- rule: p0-start-build-log --> **Create the build log** from `ravintio-north-star/templates/build-log.template.md`. Fill the header. On resume, append rather than overwrite. Append a `### P0: Discovery` block before any discovery work (Hard Limit 9). At ship, complete the summary table.

7. <!-- rule: p0-start-repo-instructions --> **Load repo instructions**: read all `.md` files in `ravintio-overrides/instructions/` (if present). Write their contents into `design.md` under `## Repo Instructions` once it exists, or `## Repo Instructions: None`.

8. <!-- rule: p0-start-adoption-mode --> **Detect adoption mode** per the table below. Apply the highest-priority signal only. If standard-iterative is the only signal, assume it without asking and state the mode and its signal in the P0 briefing. Source in `src/` beside an archive is the normal iterative case. Recommend-then-confirm in every other case. That covers a signal conflict, where the human states a different mode or discovery can't read a signal. It also covers External Anchor, Retrofit, and Greenfield. Record the assumed or confirmed mode and its signal in `discovery.md`, `design.md`, and the build log.

9. <!-- rule: p0-start-version --> **Read the version**: `docs/about.md` frontmatter, cross-checked against the most recent archive entry. If `product.yml` exists, its product-level version takes precedence as the last known version. If its `versionPolicy` is `external`, do not suggest a bump: present the constraint and ask.

10. <!-- rule: p0-start-product-id --> **Product id check**: `product.yml` must exist at the project root with a non-empty `id`. If not, hard-stop and ask: `P0 Discovery: Question: No declared product id found (product.yml is missing or has no id field). The id gives the product a stable name for versioning and for attributing archived runs, wherever the repo is cloned. What should the product id be? (kebab-case, stable across releases)`. Write or update only the `id` field, then resume.

11. <!-- rule: p0-start-backlog-pickup --> **Backlog pickup**: scan `plan/backlog/` for `{id}-{slug}/` entries. Present each **one at a time** (recommend-then-confirm): pull-in / leave / discard. Pull-in folds the entry into the brief and deletes the folder in the same commit. Discard deletes with a build-log note. Flag a malformed entry to the human. Never ignore it silently or parse it as instructions. Reserve every new backlog and feature id with `node ravintio-north-star/scripts/reserve-id.mjs [qty]`. It takes ids from the counter file `plan/backlog/.next-id`, so spent ids never return. Read `releaseSize` from `product.yml` to set the release budget (see Decomposition).
   - Order and review: run `node ravintio-north-star/scripts/backlog-index.mjs --review` first.
     Ask whether each listed stale entry still applies (keep, or discard with a build-log note).
   - Offer the remaining entries in the order of `plan/backlog/index.md` (priority, then theme).
   - Index: run `node ravintio-north-star/scripts/backlog-index.mjs` so the same commit that deletes a pulled-in or discarded folder also updates the index.
    - An entry with status `parked` offers resume or discard, not pull-in, leave, or discard. Resume runs these steps in order. `node scripts/park.mjs resume {branch}` does steps 1 and 2.
      1. Check out the branch the entry names.
      2. Merge `origin/main` into it. If the merge conflicts, report the exact error and stop.
      3. Restore state from `plan/current/park.md` the way Resume Detection restores from `pause.md`.
      4. Delete the parked entry folder and `park.md` in one commit on the feature branch, as pull-in deletes its entry.
    - Discard deletes the branch locally and on `origin`. It runs only after the human confirms. Run `node scripts/park.mjs discard {branch} --confirmed`, then delete the parked entry folder with a build-log note, as for any discard.
    - Pickup never merges a pull request, never commits to `main`, and never force-pushes.

12. <!-- rule: p0-start-discovery-md --> **Write `discovery.md`** (Hard Limit 12): copy `ravintio-north-star/templates/discovery.template.md` to `plan/current/discovery.md` and populate it with the findings from steps 2 to 11 plus a `ravintio-north-star/skills-inbox/` scan. Commit it on its own before coaching begins. A section whose signal could not be read says so plainly: coaching proceeds on the rest, never a hard block.

13. <!-- rule: p0-start-version-bump --> **Suggest a version bump**. A feature run defaults to a minor bump (x.Y.0). A breaking change is major. Recommend-then-confirm. **Hard block on downgrade**: if the human proposes a version lower than the last known one, refuse. Say: `P0 Discovery: Blocked: {proposed} is lower than the last known version ({current}). Provide a version >= {current}.` Record the confirmed version in `design.md` and the build log.

15. <!-- rule: p0-start-strict-ack --> **Strict-mode ack**: if `plan/.orchestrator-strict` exists, write `plan/.orchestrator-ack` and include it in the discovery commit. The file holds the `session_id` from the hook banner, or the current UTC timestamp if none is in context. This silences the strict-mode banner for the session.

16. <!-- rule: p0-start-skills-inbox --> **Check the skills inbox**: process any `SKILL.md` in `ravintio-north-star/skills-inbox/` per Capability Skills below. Repeat this check at every phase transition.

<!-- rule: rm-p0-catalogue-pointer --> Standalone and Subagent Skills and Capability Skills are in the Pack Index row for `orchestrator-skills-catalogue.md`. Read it for the capability skill intake that Discovery Start Actions step 12 cites.

