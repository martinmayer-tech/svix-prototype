---
title: "Migration proposal: product category and new collections"
summary: "Adds an optional categoryId to products, and three new collections to core-api. Every change is additive."
status: "accepted"
---
# Migration proposal - product category and new collections

**Component:** core-api
**Feature:** 0000007-full-crud-api
**Decided by:** agent, in ADR-0009
**Kind:** additive

## Change

| Collection | Change | Type | Nullable | Constraint |
|------------|--------|------|----------|------------|
| products | add `categoryId` | string | yes | names a category that exists |
| categories | new collection | | | unique `slug` |
| customers | new collection | | | unique `email` |
| orders | new collection | | | names a customer and products that exist |

The `core-api` data contract lists every field of the new collections.

## Why it is additive

- No field changes type, and no field goes away.
- `categoryId` is optional, so every existing product stays valid.
- The product event schemas gain an optional `categoryId`. Old payloads still match.

## Data on change

The data lives in process memory, and a restart empties it. No record needs a backfill.

## Rollback

Ship the previous version. A product with a `categoryId` loses the link on the next restart, since memory empties.

## Approval

The change adds fields only, so the agent decides it and ADR-0009 records it. No destructive step needs the human.
