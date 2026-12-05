// 0000644 req-002: history markers, change words, and sentence rules.
import { ok, repo, check, finish } from "./helpers/docs-fixture.mjs";

console.log("\n=== REQ-002: history and sentence rules ===");
const run = (body, opts = {}) => check(repo({ "docs/a.md": { text: `# T\n\n${body}\n`, ...opts } }), "check");
const fails = (body, rule, label) => {
  const r = run(body);
  ok(r.code === 1 && r.out.includes(rule), label, r.out);
};
const passes = (body, label, opts) => {
  const r = run(body, opts);
  ok(r.code === 0, label, r.out);
};
const words = (n) => `Word${" word".repeat(n - 1)}.`;

fails("Last updated: today", "history-marker", "AC-1 a Last updated line fails");
fails("The tool shipped on 2026-01-02.", "history-marker", "AC-1 an ISO date fails");
fails("The tool shipped on 7 Nov 2026.", "history-marker", "a written date fails");
fails("The tool ships on August 18, 2026.", "history-marker", "a month-first date fails");
fails("The tool is at v1.2.3 today.", "history-marker", "a version fails");
fails("The rule comes from 0000644.", "history-marker", "a feature id fails");
fails("See [the run](../plan/x.md) for 0000644-governed-living-docs.", "history-marker", "a feature slug fails");
for (const w of ["previously", "no longer", "new", "changed", "since", "will"]) {
  fails(`The tool ${w} reads.`, "change-word", `the change word ${w} fails`);
}
fails(`1. ${words(21)}`, "sentence-too-long", "AC-2 a procedure sentence of 21 words fails");
passes(`1. ${words(20)}`, "a procedure sentence of 20 words passes");
passes(words(25), "a descriptive sentence of 25 words passes");
fails(words(26), "sentence-too-long", "a descriptive sentence of 26 words fails");
fails(`${words(13).slice(0, -1)}\n${words(13)}`, "sentence-too-long", "a long sentence over two lines fails");
passes(`${words(20)} ${words(20)}`, "two short sentences pass");
fails("The file is read by the tool.", "passive-voice", "passive voice fails");
fails("The files were not checked.", "passive-voice", "passive voice with not fails");
passes("The speed is 4 and the colour is red.", "words that end like participles pass");
passes("Set `Last updated:`, `2026-01-02`, `1.2.3`, and `0000644` in code.", "AC-3 code spans pass");
passes("```\nLast updated: 0000644 on 2026-01-02 was changed\n```", "AC-3 fenced code passes");
passes("<!-- Last updated: 2026-01-02 -->", "an HTML comment passes");
passes("The server listens on 127.0.0.1 only.", "an IP address is not a version");
passes("Read [ADR-0001: A new thing is changed](adr/0001-x.md).", "an ADR title link passes");
const fm = check(repo({ "docs/a.md": { text: '---\nupdated: "2026-01-02"\nversion: "1.2.3"\n---\n# T\n\nText.\n' } }), "check");
ok(fm.code === 0, "AC-3 frontmatter passes", fm.out);
const table = run("| A | B |\n|---|---|\n| new | ok |");
ok(table.code === 1 && table.out.includes("docs/a.md:5"), "a table cell breach names its line", table.out);
passes("This was previously changed.", "a decision record turns the content rules off", { type: "decision record", sections: [] });
const index = run("| ADR | Title |\n|---|---|\n| [ADR-0001](adr/0001-x.md) | A new rule is changed on 2026-01-02 |");
ok(index.code === 0, "an ADR index row quotes the record title", index.out);
finish();
