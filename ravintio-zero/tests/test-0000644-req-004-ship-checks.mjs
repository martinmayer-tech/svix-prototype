// 0000644 req-004: ship fails a stale triggered doc and a rewritten ADR.
import { renameSync, rmSync } from "node:fs";
import { join } from "node:path";
import { ok, put, repo, git, check, manifest, finish } from "./helpers/docs-fixture.mjs";

console.log("\n=== REQ-004: ship checks ===");
const ADR = '---\nstatus: "accepted"\n---\n# ADR 1\n\nOriginal text.\n';
function world() {
  const root = repo({ "docs/a.md": { text: "# A\n\nText.\n", sections: [], updateWhen: ["src/hooks/**"] } });
  put(root, "docs/manifest/adr.yml", manifest("docs/adr/", { type: "decision record", sections: [] }));
  put(root, "docs/adr/0001-x.md", ADR);
  put(root, "src/hooks/old.mjs", "1\n");
  git(root, "init", "-q", "-b", "main");
  git(root, "add", "-A");
  git(root, "commit", "-qm", "base");
  git(root, "checkout", "-qb", "feat/x");
  return root;
}
const commit = (root) => {
  git(root, "add", "-A");
  git(root, "commit", "-qm", "work");
};
const ship = (root) => check(root, "ship", "--base", "main");

const triggers = {
  add: (root) => put(root, "src/hooks/added.mjs", "1\n"),
  delete: (root) => rmSync(join(root, "src/hooks/old.mjs")),
  rename: (root) => renameSync(join(root, "src/hooks/old.mjs"), join(root, "moved.mjs")),
};
for (const [name, act] of Object.entries(triggers)) {
  const root = world();
  act(root);
  commit(root);
  const r = ship(root);
  ok(r.code === 1 && r.out.includes("docs/a.md"), `AC-1 a hook ${name} with a stale doc fails`, r.out);
  put(root, "docs/a.md", "# A\n\nMore text.\n");
  commit(root);
  const s = ship(root);
  ok(s.code === 0 && s.out.includes("docs/a.md"), `a hook ${name} passes once the doc changes`, s.out);
}

let root = world();
put(root, "other.txt", "1\n");
commit(root);
let r = ship(root);
ok(r.code === 0 && r.out.includes("docs-check: no doc is triggered"), "AC-3 no trigger passes", r.out);

const rewrites = {
  edit: (w) => put(w, "docs/adr/0001-x.md", ADR.replace("Original", "Altered")),
  delete: (w) => rmSync(join(w, "docs/adr/0001-x.md")),
  rename: (w) => renameSync(join(w, "docs/adr/0001-x.md"), join(w, "docs/adr/0001-y.md")),
  "append with no Revision heading": (w) => put(w, "docs/adr/0001-x.md", `${ADR}\nMore.\n`),
};
for (const [name, act] of Object.entries(rewrites)) {
  root = world();
  act(root);
  commit(root);
  r = ship(root);
  ok(r.code === 1 && r.out.includes("docs/adr/0001-x.md"), `AC-2 an ADR ${name} fails`, r.out);
}

root = world();
put(root, "docs/adr/0001-x.md", `${ADR.replace("accepted", "superseded")}\n## Revision\n\nADR 2 replaces this.\n`);
put(root, "docs/adr/0002-z.md", "# ADR 2\n");
commit(root);
r = ship(root);
ok(r.code === 0, "a Revision section, a frontmatter edit, and an added ADR pass", r.out);

r = check(world(), "ship", "--base", "no-such-ref");
ok(r.code === 2, "an unknown base ref exits 2", r.out);
r = check(world(), "ship", "--base", "--output=x");
ok(r.code === 2, "a base ref that starts with a dash exits 2", r.out);

// Review findings: ship reads commits, not the working tree.
const stage = ["rm", "-q", "--cached", "docs/adr/0001-x.md"];
root = world();
git(root, ...stage);
git(root, "commit", "-qm", "drop");
r = ship(root);
ok(r.code === 1 && r.out.includes("docs/adr/0001-x.md"), "an ADR removed from HEAD but left on disk fails", r.out);

root = world();
put(root, "docs/adr/0001-x.md", ADR.replace("Original", "Altered"));
commit(root);
put(root, "docs/adr/0001-x.md", ADR);
r = ship(root);
ok(r.code === 1 && r.out.includes("adr-rewritten"), "a committed rewrite fails when the disk copy is restored", r.out);

root = world();
rmSync(join(root, "docs/manifest/manifest.schema.json"));
rmSync(join(root, "docs/adr/0001-x.md"));
commit(root);
r = ship(root);
ok(r.code === 1 && r.out.includes("manifest.schema.json"), "a branch that deletes the schema fails ship", r.out);
finish();
