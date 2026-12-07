# Feature Brief - Svix lab

## Business Goal

The agent must learn Svix well enough to answer an expert quiz. This slice builds the lab where each fact gets a live test, and the first three topics: the API surface, auth tokens, and applications.

## Features

- F-001: a `svix-lab` workspace with a harness for raw calls, lab tokens, and apps that clean up after each test.
- F-002: live experiments for the API surface and health.
- F-003: live experiments for auth tokens and org isolation.
- F-004: live experiments for applications, idempotency, paging, and error shapes.
- F-005: a knowledge base where each fact cites an experiment, and a quiz bank where each answer cites one.
- F-006: a unit test that checks every citation, and a CI step that runs the experiments on the live stack.

## Waves

One wave.

## Target Architecture

### Components

- New `svix-lab` component with experiments, a knowledge base, and a quiz bank.

### Data Ownership

- `svix-lab` owns its quiz bank and knowledge base. Svix owns the apps that the experiments create and delete.

### Integration Points

- The Svix REST API on port 8071, and the `svix-server` CLI through `docker compose exec`.

## Stack

Node.js 22 with `node:test` and `fetch`, as in the other components. No new package.

## Scope Boundaries

### In Scope

- The harness, three topics, the knowledge base, the quiz bank, the citation check, and the CI step.

### Out of Scope

- Endpoints, messages, and server settings. Later rows cover them.

### Deferred

- A quiz runner, in row 16.

## Non-Functional Requirements

- The experiments run in under 60 s on the stack.
- No experiment prints a token or a secret.

## Constraints and Assumptions

### Constraints

- Each experiment deletes the apps it creates.

### Assumptions

- The Svix image stays at 1.105.0. If it changes, the experiments show what moved.

## Scenario Paths

1. Happy path: the experiments pass on the live stack, and each quiz answer cites a passing experiment.
2. Drift: a Svix upgrade changes a behaviour, so its experiment fails and names the fact.
3. Bad citation: a quiz answer cites a missing experiment, so the unit test fails.

## Acceptance Criteria

- AC-1: the harness makes raw calls, signs lab tokens, and deletes each app it creates.
- AC-2: experiments prove the health routes, the server version, and the route count.
- AC-3: experiments prove the token rules: the org in `sub`, isolation, the error codes, the 900 s leeway, and the unchecked claims.
- AC-4: experiments prove the application rules: uids, `get_if_exists`, `PUT` and `PATCH`, metadata, idempotency, paging, and error shapes.
- AC-5: the knowledge base and the quiz bank cite only experiments that exist, and the unit test checks it.
- AC-6: CI runs the experiments on the live stack.
