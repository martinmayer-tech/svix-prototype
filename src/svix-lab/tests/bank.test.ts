// REQ-005 citations (feature 0000009). Every fact and quiz answer cites an experiment that exists.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lab = fileURLToPath(new URL("..", import.meta.url));
const read = (p: string) => readFileSync(`${lab}${p}`, "utf8");
const cite = /\bE-\d{3}\b/g;

const experiments = readdirSync(`${lab}experiments`).filter((f) => f.endsWith(".test.ts"))
  .flatMap((f) => [...read(`experiments/${f}`).matchAll(/test\("(E-\d{3}):/g)].map((m) => m[1]));

interface Question { id: string; topic: string; level: "core" | "expert"; question: string; answer: string; cites: string[] }
const bank: Question[] = JSON.parse(read("quiz/bank.json"));

const topics = readdirSync(`${lab}docs/knowledge`).filter((f) => f.endsWith(".md") && f !== "README.md");
const facts = topics.flatMap((f) => read(`docs/knowledge/${f}`).split("\n").filter((l) => l.startsWith("- ")).map((line) => ({ file: f, line })));

test("REQ-005: experiment ids are unique", () => {
  assert.ok(experiments.length > 0);
  assert.deepEqual(experiments.filter((e, i) => experiments.indexOf(e) !== i), []);
});

test("REQ-005: each quiz question has a unique id, a level, and at least one existing citation", () => {
  assert.ok(bank.length >= 20, `the bank holds ${bank.length} questions`);
  const ids = bank.map((q) => q.id);
  assert.deepEqual(ids.filter((e, i) => ids.indexOf(e) !== i), []);
  for (const q of bank) {
    assert.match(q.id, /^Q-\d{3}$/);
    assert.ok(["core", "expert"].includes(q.level), q.id);
    assert.ok(q.question.endsWith("?"), `${q.id} asks a question`);
    assert.ok(q.answer.length > 0 && q.topic.length > 0, q.id);
    assert.ok(q.cites.length > 0, `${q.id} cites an experiment`);
    for (const c of q.cites) assert.ok(experiments.includes(c), `${q.id} cites missing ${c}`);
  }
});

test("REQ-005: each knowledge fact cites experiments that exist", () => {
  assert.ok(facts.length > 0);
  for (const { file, line } of facts) {
    const cites = line.match(cite) ?? [];
    assert.ok(cites.length > 0, `${file}: "${line}" cites no experiment`);
    for (const c of cites) assert.ok(experiments.includes(c), `${file} cites missing ${c}`);
  }
});

test("REQ-005: every experiment has a fact and a quiz question", () => {
  const inFacts = new Set(facts.flatMap(({ line }) => line.match(cite) ?? []));
  const inBank = new Set(bank.flatMap((q) => q.cites));
  assert.deepEqual(experiments.filter((e) => !inFacts.has(e)), [], "experiments with no fact");
  assert.deepEqual(experiments.filter((e) => !inBank.has(e)), [], "experiments with no question");
});
