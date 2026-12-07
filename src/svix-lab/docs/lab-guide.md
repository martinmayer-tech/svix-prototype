# Svix lab guide

The Svix lab proves how the self-hosted Svix server behaves. Each fact in the [knowledge base](knowledge/README.md) cites a live experiment, and each quiz answer in `quiz/bank.json` cites one too. ADR-0012 records the design.

## Run the lab

1. Run `npm run stack:up` from the repo root.
2. Run `npm run test:lab`. It runs every experiment, one file at a time, against the live server.
3. Run `npm test -w @svix-prototype/svix-lab` to check the citations. It needs no stack.

## Files

| Path | Purpose |
|------|---------|
| `src/harness.ts` | Raw calls, lab tokens, apps that clean up, and the `svix-server` CLI |
| `experiments/*.test.ts` | One file per topic. Each test title starts with its id. |
| `docs/knowledge/` | One file per topic. Each fact ends with its experiment ids. |
| `quiz/bank.json` | Questions with a topic, a level, an answer, and the experiment ids they cite |
| `tests/bank.test.ts` | Checks that each citation names an existing experiment, and each experiment has a fact and a question |

## Harness

| Call | Purpose |
|------|---------|
| `svix(path, init)` | Calls `/api/v1{path}` and returns `status`, `headers`, and the parsed `body`. `token: null` sends no auth header. |
| `labToken(claims, secret?, header?)` | Signs a JWT with chosen claims. The secret defaults to `SVIX_JWT_SECRET`. |
| `orgToken(org?)` | A token for the default org, or the given one |
| `tempApp(t, body?, token?)` | Creates an app with a `lab-` uid and deletes it when the test ends |
| `svixCli(args)` | Runs `svix-server` in the stack's Svix container, with a 30 s limit |
| `capture(t, plan?)` | Starts a server that records each delivery's headers, raw body, and arrival time. Its `url` reaches the host through `host.docker.internal`. The plan is a status code, or a function of the request count that returns a status or `{status, delayMs, location}`. `waitFor(n)` waits for n deliveries. |
| `eventType(name)` | Creates an event type if it is missing |

## Add an experiment

1. Probe the server and find a behaviour worth knowing.
2. Write a test in the topic file, with the next free id, such as `E-019:`.
3. Run `npm run test:lab` until it passes.
4. Add the fact to the topic's knowledge file, ending with `[E-019]`.
5. Add a quiz question that cites `E-019`.
6. Run `npm test -w @svix-prototype/svix-lab`.

## Security

- The harness never prints a token, a secret, or a key. Signature experiments compare booleans, so a failure prints none.
- The CLI experiment keeps the claims and drops the token.
- Each test deletes the apps it creates, so the shared server keeps no lab data.
