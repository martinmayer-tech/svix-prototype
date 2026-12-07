# Feature Brief - Svix signatures

## Business Goal

A Svix expert explains how a webhook proves where it came from. This slice proves the signing scheme, secrets, rotation, asymmetric keys, and SDK checks with live experiments.

## Features

- F-001: a capture server in the harness that records each delivery.
- F-002: experiments for the delivery headers and the body.
- F-003: experiments that verify the HMAC signature by hand.
- F-004: experiments for default and custom secrets, and rotation.
- F-005: experiments for asymmetric keys and Ed25519 signatures.
- F-006: experiments for the JS SDK checks.
- F-007: a knowledge file and quiz questions that cite each experiment.

## Waves

One wave.

## Target Architecture

### Components

- `svix-lab` gains a capture server and a signatures topic.

### Data Ownership

- No change.

### Integration Points

- Svix delivers to the capture server through `host.docker.internal`.

## Stack

Node.js 22, `node:crypto`, and the `svix` SDK already in the repo.

## Scope Boundaries

### In Scope

- Signing, secrets, rotation, asymmetric keys, and SDK checks.

### Out of Scope

- Retries and delivery states, in row 11.

### Deferred

- Signature checks in languages other than TypeScript.

## Non-Functional Requirements

- The experiments run in under 60 s.
- No experiment prints a secret, a key, or a signature.

## Constraints and Assumptions

### Constraints

- Each experiment deletes its apps.

### Assumptions

- Svix reaches the host through `host.docker.internal`, as the stack tests show.

## Scenario Paths

1. Happy path: a delivery verifies by hand and with the SDK.
2. Rotation: a delivery after rotation verifies with the old and the new secret.
3. Asymmetric: a delivery verifies with the public key only.
4. Tamper: a changed body or an old timestamp fails the SDK check.

## Acceptance Criteria

- AC-1: the capture server records each delivery's headers and raw body.
- AC-2: experiments prove the headers, the body form, and the HMAC scheme by hand.
- AC-3: experiments prove the secret sizes, the default secret, and rotation with two and three signatures.
- AC-4: experiments prove asymmetric keys and Ed25519 signatures.
- AC-5: experiments prove the SDK's checks and its limits.
- AC-6: the knowledge base and the quiz bank cite each new experiment.
