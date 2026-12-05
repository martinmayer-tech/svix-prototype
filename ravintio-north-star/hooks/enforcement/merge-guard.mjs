#!/usr/bin/env node
/**
 * PreToolUse hook (matcher: Bash): merge guard (feature 0000043, ADR-003).
 *
 * Fail-closed design. A raw-text tripwire runs on the whole command, before
 * any parsing and whatever the length. It trips on:
 *   - `pr` then whitespace then `merge`, as words, anywhere
 *   - a GitHub API merge path (`pulls/<n>/merge`)
 *   - `gh` and `api` and `merge` in one command
 * Every command that trips the wire is blocked: merging is human-only.
 * Commands that do not trip the wire pass.
 *
 * The hook never runs, evaluates, or shells out the command text.
 * Out of scope: `git push` to main. Branch protection covers it.
 *
 * Exit codes: 0 = pass, 2 = block (message on stdout).
 * Malformed stdin and non-Bash tools exit 0, because no command text exists.
 */
import { readStdin } from "./read-stdin.mjs";

const PR_merge_RE = /\bpr\s+merge\b/;
const API_PATH_RE = /pulls\/[^\s/]*\/merge/;
const GH_RE = /\bgh\b/;
const API_RE = /\bapi\b/;
const merge_RE = /merge/;
function block(reason) {
  const message =
    "[RAVINTIO] merge-guard: Merge blocked. Merging is human-only. " + reason +
    " Next step: open a pull request and leave the merge to the human on the loop." +
    " See ravintio-north-star/standards/hook-enforcement.md.\n";
  // Claude Code shows the agent stderr on exit 2. Stdout keeps the tests' view.
  process.stderr.write(message);
  process.stdout.write(message);
  process.exit(2);
}

function trips(command) {
  return (
    PR_merge_RE.test(command) ||
    API_PATH_RE.test(command) ||
    (GH_RE.test(command) && API_RE.test(command) && merge_RE.test(command))
  );
}

let command = "";
try {
  const input = JSON.parse(await readStdin());
  const tool = input?.tool_name;
  if (tool && tool !== "Bash") process.exit(0);
  command = String(input?.tool_input?.command ?? "");
} catch {
  process.exit(0);
}

if (!trips(command)) process.exit(0);
block("The command names a pull request merge.");
