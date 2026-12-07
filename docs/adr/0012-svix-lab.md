---
title: "ADR 0012: A lab of live experiments as the source of Svix knowledge"
summary: "Each Svix fact needs a live experiment with an id. The knowledge base and the quiz bank cite those ids, and a unit test checks every citation."
status: "accepted"
component: "svix-lab"
version: "0.10.0"
---
# ADR-0012 - A lab of live experiments as the source of Svix knowledge

**Skill:** plan
**Feature:** 0000009-svix-lab
**Component:** svix-lab
**Decided by:** agent
**Date:** 2026-12-07

## Context

ADR-0011 asks for proof behind each fact the agent learns. The Svix docs also describe Svix Cloud, which differs from the self-hosted server.

## Decision

- A `svix-lab` workspace holds the experiments, the knowledge base, and the quiz bank.
- Each experiment is a `node:test` test titled with an id such as `E-007`, run live by `npm run test:lab`.
- Knowledge lines and quiz answers cite experiment ids. `bank.test.ts` checks the citations in `npm test`, with no stack.
- The harness signs lab tokens to explore auth, and never prints them.
- CI runs the lab on the live stack, so a Svix upgrade that changes behaviour fails a PR.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Notes in a single Markdown file | Quick to write | No proof, and drift goes unseen | The quiz needs proved answers |
| Experiments as stack tests in `tests/stack/` | No new workspace | Mixes learning with product tests | A workspace keeps the lab apart |
| Quiz bank in YAML | Easy to read | Needs a parser package | JSON needs no new package |

## Affected Components

| Component | Impact |
|-----------|--------|
| svix-lab | Knowledge |

## Consequences

**Positive:**
- Each answer traces to a passing test.

**Negative:**
- Each fact costs a test to write.

**Risks:**
- Live experiments add time to CI.

## Related ADRs

- ADR-0011 - related-to
- ADR-0005 - related-to

## Supersedes

- None

## Superseded By

- None
