# Feature Brief - Svix endpoint options

## Business Goal

A Svix expert explains each endpoint option and what an app portal token can do. This slice proves it live.

## Features

- F-001: experiments for endpoint create rules, `PUT`, `PATCH`, and delete.
- F-002: experiments for custom headers and forbidden headers.
- F-003: experiments for disable and throttle.
- F-004: experiments for `send-example`.
- F-005: experiments for app portal tokens and their scope.
- F-006: a knowledge file and quiz questions that cite each experiment.

## Waves

One wave.

## Target Architecture

### Components

- `svix-lab` gains an endpoints topic.

### Data Ownership

- No change.

### Integration Points

- Svix delivers to the capture server through `host.docker.internal`.

## Stack

Node.js 22 and the lab harness. No new package.

## Scope Boundaries

### In Scope

- Endpoint fields, headers, disable, throttle, `send-example`, and portal tokens.

### Out of Scope

- Automatic disable after days of failure, which a test run cannot wait for.

### Deferred

- None.

## Non-Functional Requirements

- The endpoint experiments run in under 30 s.

## Constraints and Assumptions

### Constraints

- Experiments never print a portal token. They compare booleans and claim names.

### Assumptions

- The OSS server stores `throttleRate` but does not space deliveries. If wrong, the throttle experiment shows the spacing.

## Scenario Paths

1. Happy path: an endpoint with custom headers receives them.
2. Pause: a disabled endpoint misses messages for good.
3. Test: `send-example` sends the schema example.
4. Partner access: a portal token reads only its own app.

## Acceptance Criteria

- AC-1: experiments prove endpoint create rules, `PUT`, `PATCH`, and delete.
- AC-2: experiments prove custom headers, hidden headers, and forbidden headers.
- AC-3: experiments prove disable and throttle.
- AC-4: experiments prove `send-example`.
- AC-5: experiments prove portal tokens, their scope, and logout.
- AC-6: the knowledge base and the quiz bank cite each new experiment.
