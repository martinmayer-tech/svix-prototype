# Security Report - core-api

**Skill:** validate-and-accept
**Feature:** 0000007-full-crud-api
**Version:** 0.8.0

> The review is advisory and makes no code changes.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** core-api
**Review Scope:** code review of the diff against `origin/main`

The change adds categories, customers, and orders to core-api, with link checks, status steps, filters, and eight new event types. No finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| None | - | - | - | No finding. | - | - |

## Areas checked

- Input: every body and query has a closed schema. An unknown field gets 400.
- Personal data: deleted events carry ids only. A customer deleted event holds no name or email. The BFF labels customers by name only.
- Integrity: the store checks each link before a write, and refuses deletes of records in use.
- Orders: copied prices stop a later price change from rewriting a past order.
- Limits: lines cap at 50 and quantity at 1000, so one order cannot grow without bound.
- Dependencies: no new package. `npm audit` reports 0 vulnerabilities.
- Secrets: a scan of tracked files found no value from `.env.local`.

## Risk register cross-check

| Risk | Status |
|------|--------|
| R-001 a new event type breaks a reader | mitigated: readers take types from the core-api package, the relay test counts from the catalogue, and the BFF handles any type |
| R-002 a link check misses a path | mitigated: tests cover each link and each delete |
| R-003 the topic name says products | accepted: ADR-0009 keeps the name, and the docs explain it |
