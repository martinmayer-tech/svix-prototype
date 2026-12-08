# Delivery and retries

Svix server 1.105.0, with the default retry schedule.

## Success and failure

- Any 2xx answer counts as success. Svix records the attempt with `status` 0. [E-029]
- A 4xx or 5xx answer counts as failure, with `status` 2. Svix retries both, so a 400 does not stop the retries. [E-030]
- Svix does not follow a redirect. A 301 counts as a failure, and no request reaches the `location` target. [E-031]
- A receiver that wants a redirect must give partners the final URL instead. [E-031]

## Retry timing

- The first retry comes about 5 s after the first failure. [E-032]
- After the second failure, the endpoint row shows a `nextAttempt` about 5 min later. [E-032]
- A success on any retry ends the retries. An endpoint that fails once, then answers 200, gets two requests. [E-033]

## Timeouts

- Svix waits 30 s for an answer. A request that takes longer fails with `responseStatusCode` 0 and `response` `request timed out`. [E-034]
- The timed-out attempt records a `responseDurationMs` near 30000. [E-034]
- Answer fast and do the work later. A slow receiver collects failures and retries. [E-034]

## Attempt records

- `GET .../attempt/endpoint/{endpoint_id}` lists attempts by id, highest first. Attempts made in one second can list in either order. `GET .../attempt/msg/{msg_id}` lists the same attempts by message. [E-035, E-033]
- An attempt holds `id`, `msgId`, `endpointId`, `url`, `status`, `statusText`, `response`, `responseStatusCode`, `responseDurationMs`, `timestamp`, and `triggerType`. [E-035]
- Attempt ids start `atmpt_`. [E-035]
- `response` holds the receiver's answer body, such as `lab answer 503`. [E-035]
- `triggerType` 0 marks a scheduled attempt, and 1 marks a manual one. [E-035, E-036]

## Manual delivery

- `POST .../msg/{msg_id}/endpoint/{endpoint_id}/resend` answers 202 and sends the message again with the same `svix-id`. A receiver can drop the duplicate by that header. [E-036]
- `POST .../endpoint/{endpoint_id}/recover` with a `since` time answers 202. It resends each failed message since that time as a manual attempt. [E-037]
- `recover` runs as a background task. It answers `{id, status, task}`, with an id that starts `qtask_`, the status `running`, and the task `endpoint.recover`. [E-037]

## Status and stats

- `GET .../msg/{msg_id}/endpoint` lists each endpoint with its delivery `status` and, after a failure, its `nextAttempt`. [E-038]
- `GET .../endpoint/{endpoint_id}/stats` counts attempts as `success`, `pending`, `sending`, `fail`, and `canceled`. [E-038]

## Messages

- A message holds `id`, `eventId`, `eventType`, `payload`, `channels`, and `timestamp`. [E-039]
- Message ids start `msg_`. The `eventId` is the sender's own id and is optional. [E-039]
