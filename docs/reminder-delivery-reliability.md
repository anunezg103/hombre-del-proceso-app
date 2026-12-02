# Reminder and Push Delivery Reliability

## Status

Audit finding confirmed in `worker.js`. This document specifies the corrective design; it does not change runtime behavior or the live D1 database.

## Current failure mode

The scheduled handler currently:
1. Selects due reminders with `status='pending'`.
2. Inserts an item into `notification_inbox`.
3. Updates the reminder to `status='delivered'`.
4. Attempts Web Push only after the database batch has completed.

The reminder status therefore represents neither a confirmed device delivery nor a reliable completion of all delivery channels. A failed or unavailable Push attempt can leave the reminder marked delivered. The inbox insert is useful as an in-app channel, but it must not be conflated with Web Push delivery.

## Required domain model

Treat reminder scheduling, in-app notification creation, and push delivery as separate concerns.

- **Reminder lifecycle:** `pending` → `processed` (or a clearly documented terminal state); cancellation remains explicit.
- **In-app inbox:** one durable inbox item per reminder, enforced by a unique idempotency key or unique reminder reference.
- **Push delivery:** independent state per subscription/endpoint, with `pending`, `sending`, `sent`, `retry`, and terminal `failed` states.
- **Attempt metadata:** attempt count, next attempt time, last error category, created/updated timestamps, and sent timestamp.
- **Idempotency:** a stable key derived from reminder ID and subscription identity; repeated cron runs must not create duplicate inbox items or duplicate logical deliveries.

Do not label a Web Push message as delivered merely because the provider request was attempted. A successful provider response means accepted by the push service, not proof that a human saw the notification.

## Proposed processing sequence

1. Claim due reminders atomically using a conditional update or transaction-safe claim.
2. Insert the in-app inbox row with a uniqueness constraint so retries are safe.
3. Create one push-delivery outbox row per active subscription, using a deterministic idempotency key.
4. Mark the reminder processed only after its durable in-app/outbox work has been committed.
5. Process outbox rows separately. Claim rows with a lease so overlapping cron executions cannot send the same row concurrently.
6. On a successful push-service response, mark that delivery `sent`.
7. On transient failures (network errors, 429, or 5xx), increment attempts and schedule bounded exponential backoff with jitter.
8. On permanent endpoint failures (for example, 404/410), deactivate the subscription and mark that delivery terminal.
9. Enforce a maximum attempt count and dead-letter/terminal state; expose operational counts without logging payloads or secrets.

## Suggested retry policy

Use a bounded policy, for example 1 minute, 5 minutes, 15 minutes, 1 hour, then 6 hours, with jitter and a maximum of five attempts. The exact values should be configurable and validated against Cloudflare Cron frequency, provider behavior, and user expectations. Do not retry permanent endpoint errors.

## Data migration requirements

Before implementation, inspect the authoritative D1 schema and current indexes. The migration must:
- Add the delivery/outbox table and required indexes.
- Add a uniqueness guarantee for one inbox item per reminder, after checking and resolving existing duplicates.
- Preserve existing reminder and inbox records.
- Be additive and reversible where practical.
- Be tested against a disposable D1 database populated with synthetic users, reminders, and subscriptions.

No migration may be run against the production database as part of this work.

## Acceptance tests

- Two scheduled executions over the same due reminder create one inbox item and one logical delivery per endpoint.
- A push failure does not erase or falsely complete the in-app notification.
- A transient failure is retried after its scheduled delay.
- A permanent endpoint response disables the stale subscription and does not retry forever.
- Concurrent cron executions cannot claim the same delivery simultaneously.
- A reminder cancellation prevents new delivery rows from being created.
- A reminder with no push subscriptions still produces exactly one in-app inbox item.
- A successful push is recorded as provider-accepted, not user-read.
- User A cannot access or mutate User B's reminders, inbox items, or subscriptions.

## Release gates

Do not merge or deploy the runtime correction until:
- The D1 migration passes on a disposable database.
- The above tests pass, including concurrency/idempotency cases.
- Existing reminder CRUD, account export/deletion, and notification read flows pass regression tests.
- A real-device HTTPS push test is completed with correctly configured VAPID secrets.
- Logs and metrics expose failures without exposing private keys, subscription secrets, or message contents.
