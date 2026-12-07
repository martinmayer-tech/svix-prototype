# Security Report - event-relay

**Skill:** validate-and-accept
**Feature:** 0000003-kafka-to-svix
**Version:** 0.4.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** event-relay
**Review Scope:** code review of the diff against `origin/main`

The change adds Kafka, a self-hosted Svix, and a relay, on localhost with fake data. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Credentials: `SVIX_JWT_SECRET`, `SVIX_API_TOKEN`, and `SVIX_DB_PASSWORD` stay in `.env.local`, mode 600, which git ignores. A scan of the logs and the branch diff found none.
- Exposure: Kafka, Svix, and OpenObserve bind to `127.0.0.1`. Postgres and the Collector publish no host port.
- Svix SSRF guard: `SVIX_WHITELIST_SUBNETS` allows private addresses, so local partner receivers work. This suits a local prototype only. `deploy/compose.yaml` says so.
- Input: the relay checks each event against its schema before it calls Svix, and skips bad records.
- Dependencies: `kafkajs`, `svix`, `ajv`, and the Kafka instrumentation. `npm audit` reports 0 vulnerabilities.
- Images: pinned tags for Kafka, Svix, Postgres, OpenObserve, and the Collector.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 a failed publish loses an event | accepted: log line and counter, outbox deferred |
| R-002 a secret leaks | mitigated: mode 600, `.gitignore`, and output tests |
| R-003 slow stack start in CI | mitigated: `--wait` on health checks and a 30-second warm-up wait |
