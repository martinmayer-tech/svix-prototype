#!/usr/bin/env node
/**
 * eval-run.mjs - run fixed briefs through the pipeline and print a score per brief (0000642 ADR-0374, 0000643).
 *
 * Usage: node eval-run.mjs --yes [--briefs dir] [--out dir] [--repo dir]
 *                          [--claude command] [--claude-args "args"] [--timeout seconds]
 *                          [--skill name] [--model name] [--ref ref]
 *                          [--langfuse] [--langfuse-module path]
 *
 * Each brief file in the briefs folder gets a fresh clone of the repo in {out}/{brief}/repo.
 * The runner skips a brief that is a symlink or has an empty or dot name (such as .md). If it
 * skips every brief, it exits 2. The briefs folder and the --repo project are trusted input.
 * The runner checks that --ref names a commit, checks out that commit detached (default HEAD), then runs
 * `claude -p {prompt} --output-format json` there. It adds `--model {name}` when --model is
 * given, and then your --claude-args. It finds the run folder the clone holds afterwards and
 * scores it from the output of workflow-metrics.mjs: 100 minus 20 for each breach, with a
 * floor of 0. A failed run scores 0. A run fails when the ref does not exist, the command
 * exits non-zero or times out, or no run folder with a build-log.md exists.
 *
 * Options:
 *   --skill   the skill under test, default ravintio-orchestrator. It names the skill commit.
 *   --model   a label for the results, default "default". It also goes to claude as --model.
 *   --ref     the commit, branch, or tag to check out in each clone, default HEAD.
 *   --langfuse         report the results to Langfuse after the table prints.
 *   --langfuse-module  a path to the Langfuse client module, in place of the langfuse package.
 *
 * The skill commit is the last commit in the clone that touched ravintio-zero/skills/{skill},
 * else HEAD of the clone. The runner reads the cost, the turn count, and the token counts
 * from the JSON the command prints. It reads the criteria count from the Outcome table in
 * verification-report.md in the run folder. Anything it cannot read becomes null.
 *
 * Output files in the output folder:
 *   results.md    the score table
 *   results.json  { skill, skillCommit, model, ref, briefs: [{ name, score, note, criteria,
 *                 toolCalls, tokens, costUsd }] }. eval-compare.mjs reads this file.
 *   {brief}/claude-output.txt   the output of the command for each brief
 *
 * With --langfuse, the runner checks LANGFUSE_PUBLIC_KEY and LANGFUSE_SECRET_KEY and loads the
 * client before any brief runs. It also needs LANGFUSE_BASE_URL. It exits 2 when the variable is
 * unset or empty, because the packages would then send the keys to Langfuse Cloud. It also exits 2
 * when the value starts with http:// and the host is not localhost, 127.0.0.1, or [::1].
 * The runner reads the keys from the environment only and never prints, logs, or writes a value.
 * The reporter loads only when you pass --langfuse. If Langfuse rejects any event or an upload
 * fails, the runner prints one line with the server message to stderr and exits 1. The score table
 * and results.json stay in the output folder. --langfuse needs Node.js 22 or later.
 *
 * --langfuse-module imports and runs the file as code with the full environment, so name only
 * a file you trust. Without it, the packages load from eval-langfuse/node_modules only.
 *
 * The suite runs locally on request and never in CI. The runner reads and writes no credential
 * of its own. The command gets a copy of the environment without any LANGFUSE_ variable, and
 * without an OTEL_ variable that holds a key. So it uses the maintainer's own login. It runs as
 * the same user, so it could still read the parent process or the Langfuse .env file. The output
 * scrub is a second layer. It matches the exact key text, so it does not cover an encoded key.
 *
 * Exit codes:
 *   0 - every brief got a score, a failed run included
 *   1 - the runner could not clone, read the briefs, or write the output folder, or the Langfuse
 *       report failed
 *   2 - refusal: CI environment, no --yes, no usable briefs, a missing Langfuse key, package,
 *       or LANGFUSE_BASE_URL, an unsafe LANGFUSE_BASE_URL, or a usage error
 *
 * Node.js built-ins only. The Langfuse client loads on request.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const METRICS = join(HERE, "workflow-metrics.mjs");
const DEFAULT_BRIEFS = join(HERE, "eval-briefs");
const PENALTY = 20;
const DEFAULT_TIMEOUT_SECONDS = 3600;
const DEFAULT_SKILL = "ravintio-orchestrator";
const DEFAULT_MODEL = "default";
const DEFAULT_REF = "HEAD";
const KEY_VARIABLES = ["LANGFUSE_PUBLIC_KEY", "LANGFUSE_SECRET_KEY"];
// Brief files whose name without .md is empty, ".", or "..". Each would put the clone outside its own folder.
const UNUSABLE_NAMES = [".md", "..md", "...md"];
const USAGE_FIELDS = ["input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"];
const EMPTY_ITEMS = { criteria: null, toolCalls: null, tokens: null, costUsd: null };

const PREAMBLE =
  "Run the RAVINTIO pipeline autonomously from P0 to P4 for the feature brief below. " +
  "Choose autonomous run mode and ship the change. Do not stop to ask the human.\n\n";

function refuse(message, code = 2) {
  process.stderr.write(`eval-run: ${message}\n`);
  process.exit(code);
}

function parseArgs(argv) {
  const opts = {
    yes: false,
    claude: "claude",
    claudeArgs: [],
    timeout: DEFAULT_TIMEOUT_SECONDS,
    skill: DEFAULT_SKILL,
    model: DEFAULT_MODEL,
    modelGiven: false,
    ref: DEFAULT_REF,
    langfuse: false,
    langfuseModule: undefined,
  };
  const valueFlags = [
    "--briefs", "--out", "--repo", "--claude", "--claude-args", "--timeout",
    "--skill", "--model", "--ref", "--langfuse-module",
  ];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--yes") {
      opts.yes = true;
    } else if (arg === "--langfuse") {
      opts.langfuse = true;
    } else if (valueFlags.includes(arg)) {
      const value = argv[++i];
      if (value === undefined) refuse(`${arg} needs a value`);
      if (arg === "--claude-args") opts.claudeArgs = value.split(/\s+/).filter(Boolean);
      else if (arg === "--timeout") opts.timeout = Number(value);
      else if (arg === "--langfuse-module") opts.langfuseModule = resolve(value);
      else {
        if (arg === "--model") opts.modelGiven = true;
        opts[arg.slice(2)] = value;
      }
    } else {
      refuse(`unknown argument ${arg}`);
    }
  }
  if (!Number.isFinite(opts.timeout) || opts.timeout <= 0) refuse("--timeout needs a positive number of seconds");
  if (opts.ref.startsWith("-")) refuse("--ref needs a ref name, not an option");
  return opts;
}

export function scoreFromBreaches(breaches) {
  return Math.max(0, 100 - PENALTY * breaches);
}

// Lists the *.md files that are plain files with a name. A symlink or a file named .md counts as skipped.
function listBriefs(dir) {
  if (!existsSync(dir)) refuse(`briefs folder not found: ${dir}`);
  const entries = readdirSync(dir, { withFileTypes: true }).filter((entry) => entry.name.endsWith(".md"));
  const usable = entries.filter((entry) => entry.isFile() && !UNUSABLE_NAMES.includes(entry.name));
  return {
    skipped: entries.length - usable.length,
    briefs: usable
      .map((entry) => entry.name)
      .sort()
      .map((name) => ({ name: name.replace(/\.md$/, ""), path: join(dir, name) })),
  };
}

function archiveNames(repo) {
  const dir = join(repo, "plan", "_archive");
  return existsSync(dir) ? readdirSync(dir) : [];
}

// The run folder is a new plan/_archive/{run} that holds a build-log.md, else plan/current.
function findRunFolder(repo, before) {
  const archive = join(repo, "plan", "_archive");
  const fresh = archiveNames(repo)
    .filter((name) => !before.includes(name))
    .map((name) => join(archive, name))
    .filter((dir) => existsSync(join(dir, "build-log.md")))
    .sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs);
  if (fresh.length > 0) return fresh[0];
  const current = join(repo, "plan", "current");
  return existsSync(join(current, "build-log.md")) ? current : null;
}

function scoreRun(runFolder) {
  const result = spawnSync(process.execPath, [METRICS, runFolder], { encoding: "utf8" });
  if (result.status !== 0) return { score: 0, note: "metrics unreadable", failed: true };
  const match = /Breaches: (\d+)\./.exec(result.stdout);
  if (!match) return { score: 0, note: "no Breaches line", failed: true };
  const breaches = Number(match[1]);
  return { score: scoreFromBreaches(breaches), note: breaches === 0 ? "ok" : `${breaches} breach${breaches === 1 ? "" : "es"}` };
}

// Parses the output of the command as JSON. It tries all of stdout, then the last non-empty line.
function parseResultJson(stdout) {
  const candidates = [stdout, ...stdout.split("\n").filter((line) => line.trim() !== "").slice(-1)];
  for (const text of candidates) {
    try {
      const value = JSON.parse(text);
      if (value && typeof value === "object") return value;
    } catch {
      // Try the next candidate.
    }
  }
  return null;
}

const numberOrNull = (value) => (typeof value === "number" && Number.isFinite(value) ? value : null);

function readUsage(stdout) {
  const json = parseResultJson(stdout);
  if (!json) return { toolCalls: null, tokens: null, costUsd: null };
  const usage = json.usage && typeof json.usage === "object" ? json.usage : {};
  const counts = USAGE_FIELDS.map((field) => numberOrNull(usage[field])).filter((count) => count !== null);
  return {
    toolCalls: numberOrNull(json.num_turns),
    tokens: counts.length > 0 ? counts.reduce((sum, count) => sum + count, 0) : null,
    costUsd: numberOrNull(json.total_cost_usd),
  };
}

function tableCells(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

// Counts the rows of the first table whose header has an Outcome column. Returns null with no such table.
function readCriteria(runFolder) {
  const file = join(runFolder, "verification-report.md");
  if (!existsSync(file)) return null;
  const lines = readFileSync(file, "utf8").split("\n");
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!lines[i].trim().startsWith("|") || !/^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(lines[i + 1])) continue;
    const column = tableCells(lines[i]).findIndex((cell) => cell.toLowerCase() === "outcome");
    if (column < 0) continue;
    let met = 0;
    let total = 0;
    for (let j = i + 2; j < lines.length && lines[j].trim().startsWith("|"); j++) {
      total += 1;
      if (tableCells(lines[j])[column] === "verified") met += 1;
    }
    return total > 0 ? { met, total } : null;
  }
  return null;
}

// Removes each key value from text. This second layer covers a key that reaches the output some other way.
function scrubKeys(text) {
  let result = text;
  for (const name of KEY_VARIABLES) {
    if (process.env[name]) result = result.split(process.env[name]).join("[redacted]");
  }
  return result;
}

// The command needs no Langfuse setting, so the child gets no LANGFUSE_ variable. It keeps its own
// OpenTelemetry settings, except one that holds a key.
function childEnvironment() {
  const [publicKey, secretKey] = KEY_VARIABLES.map((name) => process.env[name]);
  const secrets = [publicKey, secretKey].filter(Boolean);
  if (publicKey && secretKey) secrets.push(Buffer.from(`${publicKey}:${secretKey}`).toString("base64"));
  return Object.fromEntries(Object.entries(process.env).filter(([name, value]) =>
    !name.startsWith("LANGFUSE_") && !(name.startsWith("OTEL_") && secrets.some((secret) => value.includes(secret)))));
}

function skillCommitOf(clone, skill) {
  const log = spawnSync("git", ["-C", clone, "log", "-1", "--format=%H", "--", `ravintio-zero/skills/${skill}`], { encoding: "utf8" });
  const touched = log.status === 0 ? log.stdout.trim() : "";
  if (touched) return touched;
  const head = spawnSync("git", ["-C", clone, "rev-parse", "HEAD"], { encoding: "utf8" });
  return head.status === 0 ? head.stdout.trim() : null;
}

// Returns the row items and the skill commit of the clone. The commit is null when the clone has none.
function runBrief(brief, opts, repoRoot) {
  const dir = join(opts.out, brief.name);
  const clone = join(dir, "repo");
  mkdirSync(dir, { recursive: true });
  const fail = (note, skillCommit = null) => ({ score: 0, note, ...EMPTY_ITEMS, skillCommit });
  const cloned = spawnSync("git", ["clone", "--quiet", repoRoot, clone], { encoding: "utf8" });
  if (cloned.status !== 0) return fail("clone failed");
  // The commit check stops a ref that names a file path, which checkout would accept as a pathspec.
  const resolved = spawnSync("git", ["-C", clone, "rev-parse", "--verify", "--end-of-options", `${opts.ref}^{commit}`], { encoding: "utf8" });
  const hash = resolved.status === 0 ? resolved.stdout.trim() : "";
  if (!hash) return fail("ref not found");
  const checkout = spawnSync("git", ["-C", clone, "checkout", "--quiet", "--detach", hash], { encoding: "utf8" });
  if (checkout.status !== 0) return fail("ref not found");
  const skillCommit = skillCommitOf(clone, opts.skill);
  const before = archiveNames(clone);
  const prompt = PREAMBLE + readFileSync(brief.path, "utf8");
  const args = ["-p", prompt, "--output-format", "json", ...(opts.modelGiven ? ["--model", opts.model] : []), ...opts.claudeArgs];
  const childEnv = childEnvironment();
  const ran = spawnSync(opts.claude, args, {
    cwd: clone,
    env: childEnv,
    encoding: "utf8",
    timeout: opts.timeout * 1000,
    maxBuffer: 256 * 1024 * 1024,
  });
  writeFileSync(join(dir, "claude-output.txt"), scrubKeys(`${ran.stdout || ""}${ran.stderr || ""}`));
  if (ran.error) return fail(ran.error.code === "ETIMEDOUT" ? "timed out" : "command failed to start", skillCommit);
  if (ran.status !== 0) return fail(`command exited ${ran.status}`, skillCommit);
  const runFolder = findRunFolder(clone, before);
  if (!runFolder) return fail("no run folder", skillCommit);
  const scored = scoreRun(runFolder);
  if (scored.failed) return fail(scored.note, skillCommit);
  return { ...scored, criteria: readCriteria(runFolder), ...readUsage(ran.stdout || ""), skillCommit };
}

// Checks the keys and loads the client. Each failure refuses with exit 2 before any brief runs.
async function prepareLangfuse(opts) {
  const reporter = await import(pathToFileURL(join(HERE, "eval-langfuse", "index.mjs")).href);
  const missing = reporter.missingKeys(process.env);
  if (missing.length > 0) refuse(`--langfuse needs these environment variables: ${missing.join(", ")}. Set them and run again.`);
  const problem = reporter.baseUrlProblem(process.env);
  if (problem) refuse(problem);
  try {
    return { reporter, client: await reporter.loadClient(process.env, opts.langfuseModule) };
  } catch (err) {
    return refuse(reporter.redact(err.message, process.env));
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (process.env.CI || process.env.GITHUB_ACTIONS) {
    refuse("the suite runs locally on request and never in CI. It spends paid model calls.");
  }
  const briefDir = resolve(opts.briefs || DEFAULT_BRIEFS);
  const { briefs, skipped } = listBriefs(briefDir);
  if (briefs.length === 0) {
    refuse(skipped > 0
      ? `skipped all ${skipped} briefs in ${briefDir}, because each is a symlink or has an empty or dot name`
      : `no brief files in ${briefDir}`);
  }
  if (skipped > 0) process.stderr.write(`eval-run: skipped ${skipped} brief${skipped === 1 ? "" : "s"} that ${skipped === 1 ? "is a symlink or has" : "are symlinks or have"} an empty or dot name\n`);
  if (!opts.yes) {
    refuse(`${briefs.length} briefs would run. Each brief starts a full pipeline run with paid model calls on your Claude account. Pass --yes to run them.`);
  }
  const langfuse = opts.langfuse ? await prepareLangfuse(opts) : null;
  const top = spawnSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", cwd: opts.repo ? resolve(opts.repo) : process.cwd() });
  const repoRoot = opts.repo ? resolve(opts.repo) : top.stdout.trim();
  if (!repoRoot || (!opts.repo && top.status !== 0)) refuse("run the suite inside a git repo or pass --repo", 1);
  opts.out = resolve(opts.out || join(tmpdir(), `ravintio-eval-${new Date().toISOString().replace(/[:.]/g, "-")}`));
  try {
    mkdirSync(opts.out, { recursive: true });
  } catch (err) {
    refuse(`cannot write ${opts.out}: ${err.message}`, 1);
  }

  let skillCommit = null;
  const rows = briefs.map((brief) => {
    const { skillCommit: commit, ...row } = runBrief(brief, opts, repoRoot);
    if (skillCommit === null) skillCommit = commit;
    return { name: brief.name, ...row };
  });
  const table = [
    "| Brief | Score | Result |",
    "|-------|-------|--------|",
    ...rows.map((row) => `| ${row.name} | ${row.score} | ${row.note} |`),
  ].join("\n");
  writeFileSync(join(opts.out, "results.md"), `${table}\n`);
  const results = { skill: opts.skill, skillCommit, model: opts.model, ref: opts.ref, briefs: rows };
  writeFileSync(join(opts.out, "results.json"), `${JSON.stringify(results, null, 2)}\n`);
  process.stdout.write(`${table}\n\nOutput folder: ${opts.out}\n`);

  if (langfuse) {
    try {
      await langfuse.reporter.reportRun(langfuse.client, { skill: opts.skill, skillCommit: skillCommit || "unknown", model: opts.model, rows });
    } catch (err) {
      process.stderr.write(`eval-run: Langfuse report failed: ${langfuse.reporter.oneLine(err && err.message ? err.message : err, process.env)}\n`);
      process.exitCode = 1;
    }
  }
}

await main();
