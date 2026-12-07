# Verification Report - 0000007-full-crud-api

## What ran

- A clean clone ran `npm ci`, `npm run typecheck`, and `npm test`: 71 tests, 71 pass, 0 fail.
- `baseline-failures.mjs check` exits 0.
- `npm run test:stack` passed on the live stack: 3 tests, 3 pass, with the new order test.
- `npm run test:e2e` passed 3 browser tests, with an order step in the partner site test.

## Results

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-001 AC-1 Resources | Test | verified | Categories and customers pass create, read, list, update, and delete. A duplicate slug or email gets 409. Bad bodies get 400 |
| REQ-002 AC-2 Links | Test | verified | An unknown category, customer, or product gets 409. A used category or customer stays with 409. `categoryId: null` removes the link |
| REQ-003 AC-3 Orders | Test | verified | Lines copy the price, and the total equals their sum. Mixed currencies, repeats, and bad sizes get 400. Each wrong step gets 409. A later price change or delete leaves the order intact |
| REQ-004 AC-4 Lists | Test | verified | Each list filters by its fields and pages with no gaps. 250 matching orders page in full. A filtered list over 1000 orders answers in under 100 ms. An unknown query field gets 400 |
| REQ-005 AC-5 Events | Test | verified | A full flow emits nine events in order, each valid against its schema. Refused calls emit none. The spec lists 11 webhooks. The BFF shows any event type |
| REQ-006 AC-6 Live | Live run | verified | A receiver with no filter got the customer and both order events from Svix. Partner A's site showed the order events, and partner B's did not |

## Notes

- The order stack test passed on its first run, since U1 to U4 had built the code it covers.
- The migration proposal records the additive `categoryId` field and the new collections. No destructive change took place.
