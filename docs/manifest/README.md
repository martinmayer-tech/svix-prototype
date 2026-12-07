# Doc manifests

Each file under `docs/` has one manifest in this folder. The manifest fixes the scope and rules of the doc.
Read the manifest before you edit a doc. `manifest.schema.json` describes each field.
A manifest with `mode: starter` reports breaches as warnings. Rewrite the doc, then remove that key.

## Docs

- `docs/adr/`: architecture decision records, one file per decision, numbered from `docs/adr/.next-id`.
- `docs/architecture-overview.md`: the components, their links, data ownership, and key decisions.
- `docs/decisions-index.md`: one row per ADR with its status.
- `docs/mac-run-guide.md`: the checks for the local run on a Mac.
