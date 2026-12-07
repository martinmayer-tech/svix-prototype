# Feature Brief - Svix routing

## Business Goal

A Svix expert explains how Svix decides which endpoint gets which message. This slice proves it live.

## Features

- F-001: experiments for event types, schemas, archiving, and expunge.
- F-002: experiments for endpoint event type filters and channels.
- F-003: experiments for message idempotency, `eventId`, and inline apps.
- F-004: experiments for message lists, content flags, retention, and content expunge.
- F-005: a knowledge file and quiz questions that cite each experiment.

## Waves

One wave.

## Target Architecture

### Components

- `svix-lab` gains a routing topic.

### Data Ownership

- No change.

### Integration Points

- Svix delivers to the capture server through `host.docker.internal`.

## Stack

Node.js 22 and the lab harness. No new package.

## Scope Boundaries

### In Scope

- Event types, filters, channels, idempotency, lists, and content expunge.

### Out of Scope

- Message tags, which the OSS server lacks.

### Deferred

- Bulk expunge, whose answer the probe could not explain.

## Non-Functional Requirements

- The routing experiments run in under 30 s.

## Constraints and Assumptions

### Constraints

- Each experiment uses its own event type names and expunges them after.

### Assumptions

- Svix does not validate payloads against a schema. If wrong, the schema experiment shows it.

## Scenario Paths

1. Happy path: a filtered endpoint gets only its event types.
2. Channel: a channel endpoint skips messages without its channel.
3. Retry: a repeated `idempotency-key` replays the first message.
4. Privacy: content expunge removes a payload after delivery.

## Acceptance Criteria

- AC-1: experiments prove event type rules, schemas, archiving, and expunge.
- AC-2: experiments prove event type filters and channel routing.
- AC-3: experiments prove idempotency, `eventId`, and inline apps.
- AC-4: experiments prove message lists, payload rules, and content expunge.
- AC-5: the knowledge base and the quiz bank cite each new experiment.
