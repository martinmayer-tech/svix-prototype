#!/usr/bin/env node
/**
 * eval-compare.mjs - print two evaluation result sets side by side (0000643 REQ-003).
 *
 * Usage: node eval-compare.mjs {folder-a} {folder-b}
 *
 * Each folder holds the results.json that eval-run.mjs writes. The command prints a heading
 * line for each side with the skill, the first seven characters of the skill commit, and the
 * model. It then prints one markdown table. Each brief that either side holds gets five rows
 * in a fixed order: workflow, criteria, tool_calls, tokens, and cost_usd. Briefs sort by name.
 *
 * A null value prints "none". A brief that one side lacks prints "missing" for that side.
 * The command needs no network, no Langfuse server, and no key. It reads no environment variable.
 *
 * Exit codes:
 *   0 - the comparison printed
 *   2 - usage error, a folder that does not exist, or a folder with no readable results.json.
 *       The command prints one line to stderr and nothing to stdout.
 *
 * Node.js built-ins only.
 */

import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const COMMIT_LENGTH = 7;
const NONE = "none";
const MISSING = "missing";

// Each item names a table row and reads its value from one brief.
const ITEMS = [
  { name: "workflow", read: (brief) => brief.score },
  { name: "criteria", read: (brief) => (brief.criteria ? `${brief.criteria.met}/${brief.criteria.total}` : null) },
  { name: "tool_calls", read: (brief) => brief.toolCalls },
  { name: "tokens", read: (brief) => brief.tokens },
  { name: "cost_usd", read: (brief) => brief.costUsd },
];

function refuse(message) {
  process.stderr.write(`eval-compare: ${message}\n`);
  process.exit(2);
}

function readResults(folder) {
  if (!existsSync(folder) || !statSync(folder).isDirectory()) refuse(`folder not found: ${folder}`);
  const file = join(folder, "results.json");
  if (!existsSync(file)) refuse(`no results.json in ${folder}`);
  let results;
  try {
    results = JSON.parse(readFileSync(file, "utf8"));
  } catch (err) {
    refuse(`cannot read ${file}: ${err.message}`);
  }
  if (!results || !Array.isArray(results.briefs)) refuse(`no briefs array in ${file}`);
  return results;
}

function formatValue(value) {
  return value === null || value === undefined ? NONE : String(value);
}

export function headingLine(side, results) {
  const commit = typeof results.skillCommit === "string" ? results.skillCommit.slice(0, COMMIT_LENGTH) : NONE;
  return `${side}: skill ${formatValue(results.skill)}, commit ${commit}, model ${formatValue(results.model)}`;
}

function briefsByName(results) {
  return new Map(results.briefs.map((brief) => [brief.name, brief]));
}

export function compareRows(resultsA, resultsB) {
  const a = briefsByName(resultsA);
  const b = briefsByName(resultsB);
  const names = [...new Set([...a.keys(), ...b.keys()])].sort();
  const cell = (briefs, name, item) => (briefs.has(name) ? formatValue(item.read(briefs.get(name))) : MISSING);
  return names.flatMap((name) =>
    ITEMS.map((item) => `| ${name} | ${item.name} | ${cell(a, name, item)} | ${cell(b, name, item)} |`),
  );
}

function main() {
  const args = process.argv.slice(2);
  if (args.length !== 2) refuse("usage: eval-compare.mjs {folder-a} {folder-b}");
  const [resultsA, resultsB] = args.map(readResults);
  const lines = [
    headingLine("A", resultsA),
    headingLine("B", resultsB),
    "",
    "| Brief | Item | A | B |",
    "|-------|------|---|---|",
    ...compareRows(resultsA, resultsB),
  ];
  process.stdout.write(`${lines.join("\n")}\n`);
}

main();
