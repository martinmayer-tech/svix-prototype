# Svix knowledge base

Each fact here comes from a live experiment on the self-hosted Svix server in this repo. The experiment ids in square brackets name the test that proves the fact. Run `npm run test:lab` to prove them all again.

## Method

1. Probe the live server and write the finding as an experiment in `src/svix-lab/experiments/`.
2. Give the test the next free id, such as `E-019`, at the start of its title.
3. Run the experiment until it passes on the live stack.
4. Add the fact to the topic file below, with its id.
5. Add at least one quiz question to `src/svix-lab/quiz/bank.json` that cites the id.

`src/svix-lab/tests/bank.test.ts` fails if a fact or a question cites a missing experiment, or if an experiment has no fact or question.

## Scope

The facts hold for `svix/svix-server:v1.105.0`, the open-source server. Svix Cloud offers more, such as transformations and the hosted app portal. A fact about Svix Cloud enters this base only with an experiment that proves it. The OSS spec has no message `tags` field, so the base holds no tag facts.

## Topics

| Topic | File |
|-------|------|
| API surface and auth tokens | [api-and-auth.md](api-and-auth.md) |
| Applications | [applications.md](applications.md) |
| Signatures, secrets, and rotation | [signatures.md](signatures.md) |
| Delivery, retries, and recovery | [delivery.md](delivery.md) |
| Event types, filters, channels, and content | [routing.md](routing.md) |
| Endpoint options and portal access | [endpoints.md](endpoints.md) |
