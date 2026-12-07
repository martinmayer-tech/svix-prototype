# Design - 0000009-svix-lab

## Feature
- Problem: the agent has no proved knowledge of Svix behaviour, so a quiz answer would rest on memory.
- Adoption mode: standard iterative. Signal: `plan/_archive/` holds eight runs.
- Feature ID: 0000009-svix-lab
- Discovery: see `plan/current/discovery.md`.
- Track: standard.

## Product Layer
- User story US-001: As the agent, I prove each Svix fact with a live test before I state it.
- User story US-002: As the human, I quiz the agent and see the test behind each answer.
- Expected behaviour: see AC-1 to AC-6 in the feature brief.
- Acceptance check: AC-1 to AC-6.
- Version: 0.9.0 to 0.10.0, a minor bump.

## Architecture Layer
- Latency: the experiments run in under 60 s.
- Security:
  - The harness signs lab tokens with `SVIX_JWT_SECRET` from `.env.local`, in memory only.
  - No experiment logs a token. The CLI experiment reads the claims and drops the token.
  - Data classification: fake data only.
- Observability: Svix traces go to OpenObserve as before. The lab adds no service.

## Engineering Layer
- `src/svix-lab/src/harness.ts`:
  - `svix(path, init)` makes a raw call and returns the status, headers, and parsed body.
  - `labToken(claims)` signs an HS256 JWT.
  - `tempApp(t, body)` creates an app with a unique uid and deletes it when the test ends.
- Experiments live in `src/svix-lab/experiments/*.test.ts`. Each test title starts with its id, such as `E-007:`.
  - `api-surface.test.ts`: E-001 to E-002.
  - `auth.test.ts`: E-003 to E-009.
  - `applications.test.ts`: E-010 to E-018.
- `npm run test:lab` runs the experiments. The CI stack job runs it after the stack tests.
- `src/svix-lab/docs/knowledge/` holds one file per topic. Each fact line ends with its experiment ids, such as `[E-007]`.
- `src/svix-lab/quiz/bank.json` holds each question with its topic, level, answer, and cited experiment ids.
- `src/svix-lab/tests/bank.test.ts` runs in `npm test`. It checks that ids are unique, and that every citation names an existing experiment. It also checks that every experiment has a citation.
- `src/svix-lab/docs/lab-guide.md` shows how to run the lab and add an experiment.
- ADR-0012 records the lab design.

## Component Paths
- src/svix-lab/
- package.json
- tsconfig.json
- package-lock.json
- .github/workflows/
- README.md
- product.yml
- plan/
- docs/

## Scope
- In: F-001 to F-006 in the brief.
- Out: endpoints, messages, and server settings.
- Deferred: the quiz runner, in row 16.

## Assumptions
- The Svix image stays at 1.105.0. Impact if wrong: the experiments show what moved.

## Risks
- An experiment leaves apps behind after a failure. Likelihood medium, impact low. Mitigation: `tempApp` deletes in `t.after`, and each uid carries a lab prefix.
- A token leaks into a log. Likelihood low, impact high. Mitigation: the harness never prints tokens, and the CLI experiment keeps the claims only.
- The leeway test flakes near the 900 s edge. Likelihood low, impact low. Mitigation: test at 840 s and 960 s, clear of the edge.

## Dependencies
- Upstream: the local stack from 0000003.
- Downstream: rows 10 to 16 add topics to the lab.
- Approved dependencies: none new.

## Active Skills
None

## Skill Map
P1 fills this table per requirement.

## Repo Instructions
None

## Confirmation
Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 07 DEC 2026 @ 11:09 PM UTC
