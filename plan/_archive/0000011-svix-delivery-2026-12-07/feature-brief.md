# Feature Brief - Svix delivery and retries

## Business Goal

A Svix expert explains what counts as a delivery, when Svix retries, and how to recover. This slice proves it live.

## Features

- F-001: a capture server that answers each request by a plan of status codes and delays.
- F-002: experiments for success and failure answers, redirects, and timeouts.
- F-003: experiments for the retry timing and the end of retries.
- F-004: experiments for attempt records, per-endpoint status, and stats.
- F-005: experiments for resend and recover.
- F-006: a knowledge file and quiz questions that cite each experiment.

## Waves

One wave.

## Target Architecture

### Components

- `svix-lab` gains a planned capture server and a delivery topic.

### Data Ownership

- No change.

### Integration Points

- Svix delivers to the capture server through `host.docker.internal`.

## Stack

Node.js 22 and the lab harness. No new package.

## Scope Boundaries

### In Scope

- Answers, retries, timeouts, attempts, resend, recover, and stats.

### Out of Scope

- A custom retry schedule, which needs a server setting, in row 14.

### Deferred

- The full default schedule past 5 min, which takes hours to watch.

## Non-Functional Requirements

- The delivery experiments run in under 90 s, with the 30 s timeout test.

## Constraints and Assumptions

### Constraints

- Each experiment deletes its apps, which stops further retries.

### Assumptions

- The default schedule starts at 5 s and then 5 min. If wrong, the timing experiment shows the real values.

## Scenario Paths

1. Happy path: a 2xx answer ends delivery at once.
2. Failure: a 500 answer gets a retry about 5 s later.
3. Timeout: a hung endpoint fails after 30 s.
4. Recovery: after a fix, `recover` resends each failed message.

## Acceptance Criteria

- AC-1: the capture server answers by plan, with status codes and delays.
- AC-2: experiments prove which answers count as success or failure, and that Svix does not follow redirects.
- AC-3: experiments prove the first retry delay, the next attempt time, and that a success ends retries.
- AC-4: experiments prove the 30 s timeout and the attempt record fields.
- AC-5: experiments prove resend, recover, per-endpoint status, and stats.
- AC-6: the knowledge base and the quiz bank cite each new experiment.
