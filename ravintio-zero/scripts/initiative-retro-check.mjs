#!/usr/bin/env node
// Lists each initiative step that has no retrospective record (0000657 REQ-002, ADR-0370).
//
// Usage:
//   node initiative-retro-check.mjs [--initiative PATH] [--retros DIR]
//
// Reads the feature ids from the step table of the initiative file. A step has a record when
// a file in the retrospectives folder starts with its feature id. Prints one line for each
// step with none and exits 1. Exits 0 when every step has a record. A gap never blocks
// delivery, so the caller reports the list and carries on.

import fs from 'node:fs';
import path from 'node:path';

function fail(message) {
  process.stderr.write(`initiative-retro-check: ${message}\n`);
  process.exit(2);
}

function parse(argv) {
  const opts = {
    initiative: 'plan/current-initiative/initiative.md',
    retros: 'plan/retrospectives',
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--initiative') opts.initiative = argv[++i] ?? '';
    else if (argv[i] === '--retros') opts.retros = argv[++i] ?? '';
    else fail('usage: initiative-retro-check.mjs [--initiative PATH] [--retros DIR]');
  }
  return opts;
}

const opts = parse(process.argv.slice(2));

let text;
try {
  text = fs.readFileSync(opts.initiative, 'utf8');
} catch {
  fail('the initiative file is missing');
}

let records = [];
try {
  records = fs.readdirSync(opts.retros).filter((name) => name.endsWith('.md'));
} catch {
  records = [];
}

const steps = [];
let inSteps = false;
for (const line of text.split('\n')) {
  if (/^## /.test(line)) inSteps = /^## Steps\b/.test(line);
  if (!inSteps) continue;
  const m = line.match(/^\|\s*(\d+)\s*\|\s*(\d{7}-[a-z0-9-]+)\s*\|/);
  if (m) steps.push({ step: m[1], id: m[2] });
}

const missing = steps.filter((s) => !records.some((name) => name.startsWith(s.id)));
for (const s of missing) {
  process.stdout.write(`initiative-retro-check: step ${s.step} ${s.id} has no retrospective in ${path.basename(opts.retros)}/\n`);
}
if (missing.length === 0) {
  process.stdout.write(`initiative-retro-check: all ${steps.length} steps have a retrospective\n`);
}
process.exit(missing.length === 0 ? 0 : 1);
