# Reminder and Push Delivery Reliability

## Status

The first staged runtime implementation is present on `feat/experience-2-architecture-foundation`. The Worker code is not deployed. Migration `0002_push_delivery_outbox.sql` has been applied only to the `hdp-development` D1 database bound to `hdp-mvp-preview`; the table and indexes were verified, and the outbox contains zero rows. No production database was changed.

## Domain model

Reminder scheduling, in-app notification creation, and Web Push delivery are separate concerns.

- **Reminder lifecycle:** the existing `pending`, `delivered`, and `cancelled` values are preserved for compatibility. In this implementation, `delivered` means the due reminder was materialized into the in-app inbox; it does not mean Web Push was accepted or displayed.
- **In-app inbox:** one durable inbox item per reminder, protected by the existing unique `reminder_id`.
- **Push delivery:** independent state per subscription, stored in `push_deliveries` with `pending`, `sending`, `retry`, `sent`, and terminal `failed` states.
- **Attempt metadata:** attempt count, next attempt time, lease expiry, provider status, error category, and sent timestamp.
- **Idempotency:** stable key derived from reminder ID and subscription ID; uniqueness is also enforced by `UNIQUE(reminder_id, subscription_id)`.

A 2xx response means the push service accepted the request. It does not prove that the device displayed the notification or that the user read it.

## Implemented processing sequence

1. Scheduled processing selects due reminders.
2. For each candidate, a D1 batch first conditionally changes the reminder from `pending` to `delivered` for the same user.
3. Inbox and outbox inserts are conditional on the reminder being in the materialized `delivered` state. This prevents a cancelled reminder from creating new notifications and makes overlapping cron runs idempotent.
4. Inbox insertion and outbox insertion use `INSERT OR IGNORE` plus database uniqueness constraints.
5. The outbox processor claims due rows with a conditional update, a unique lease token, and a 10-minute lease. Every completion/retry/failure write is fenced by the active token, so an expired worker cannot overwrite a newer claim. Expired leases can be reclaimed.
6. A successful 2xx provider response marks the delivery `sent` and updates the subscription's last-success timestamp.
7. 404/410 removes the stale subscription and marks that delivery terminal.
8. 429, 5xx, and thrown network/crypto errors use bounded retries with delays of approximately 1, 5, 15, and 60 minutes plus jitter. Other provider statuses are treated as permanent.
9. The attempt limit is five; expired claims at the limit are marked failed.
10. Account export includes delivery metadata; account deletion explicitly removes delivery rows before subscriptions.

All outbox reads and subscription success updates enforce matching user ownership. Failure logs omit endpoint details and payload contents.

## Delivery semantics and known limitations

- This is **at-least-once** delivery, not exactly-once delivery. If a push service accepts a request but the subsequent database update fails, a later retry may send a duplicate. The stable Web Push tag helps client-side replacement where supported, but does not guarantee exactly-once behavior.
- The current outbox processor is invoked by the scheduled handler. Cron cadence and the lease duration should be validated together in staging.
- Other scheduled notifications (such as early-warning alerts and periodic habit follow-ups) still use the legacy direct-push function. They are outside this reminder-specific outbox change.
- If VAPID keys are unavailable, the inbox continues to work and outbox rows remain pending. Real device delivery requires valid VAPID configuration.
- A successful provider response is recorded as provider acceptance, not as proof of display/read.

## Validation completed

- GitHub Actions run #54 passed on branch head `9148b2865f661858f283a735df53cddc7fc2b98b`, including Worker syntax and all regression tests.
- SQLite-backed tests execute the actual migration and verify uniqueness, claim exclusivity, lease reclamation, stale-worker fencing, attempt exhaustion, ownership joins, and account deletion cascade.
- The additive migration was applied to `hdp-development` only; D1 schema verification confirmed `lease_token`, both indexes, and zero outbox rows.
- An isolated disposable D1 database was created for synthetic integration checks and deleted after validation. D1 confirmed competing claims yield exactly one winner, an expired lease can be reclaimed, a stale lease token cannot finalize the row, a current token can, cross-user joins return no row, attempt exhaustion becomes terminal, user deletion cascades only that user's records, and duplicate reminder/subscription pairs are rejected.
- Push subscription registration now restricts endpoint hosts to supported browser push providers, rejects non-HTTPS/nonstandard-port/credential-bearing URLs, bounds key sizes, and disables redirects during delivery to reduce SSRF and redirect-abuse risk.
- The Worker code remains undeployed. No production database or Worker was changed.

## Remaining acceptance tests

- Run D1-specific behavior tests against an isolated disposable database; the current development migration check verified schema only.
- Exercise duplicate and overlapping scheduled executions with real D1 transactions/batches.
- Simulate transient provider errors, permanent errors, missing subscriptions, expired leases, and attempt exhaustion.
- Verify cancellation races and no-subscription inbox behavior.
- Verify cross-user isolation and account export/deletion.
- Complete a real-device HTTPS push test with VAPID secrets.
- Confirm all reminder CRUD and notification-read flows remain intact.

## Release gates

Do not merge or deploy until the latest branch CI is green, the migration and runtime behavior pass staging D1 integration tests, the remaining acceptance tests pass, and a real-device push test is completed. No production migration or deployment is authorized by this change.
