# D1 outbox migration notes

## Live schema inspection (read-only)

The existing D1 database was inspected through read-only metadata and count queries.

Confirmed current definitions:
- `reminders.status` is constrained to `pending`, `delivered`, and `cancelled`.
- `notification_inbox.reminder_id` is already `UNIQUE`; a second uniqueness migration is unnecessary.
- `push_subscriptions.endpoint` is `UNIQUE`; subscriptions have an opaque row ID.
- Existing due-reminder indexes cover `(status, scheduled_at)` and `(user_id, status, scheduled_at)`.
- At inspection time, `reminders`, `notification_inbox`, and `push_subscriptions` each contained zero rows. This is a point-in-time observation, not a permanent invariant.

## Migration added

`0002_push_delivery_outbox.sql` adds `push_deliveries`, with one logical row per reminder/subscription pair, a unique idempotency key, independent delivery state, retry metadata, and a lease field for concurrency control.

The subscription ID is intentionally stored without a foreign key. If an expired endpoint is removed from `push_subscriptions`, its delivery history should not disappear through a cascading delete. The processor must detect a missing subscription and terminally fail the associated pending delivery.

The reminder and user foreign keys preserve existing account/reminder deletion semantics.

## Important implementation constraints

- Keep the current reminder status constraint unchanged. `delivered` continues to mean the in-app inbox item was durably materialized, not that a device received or displayed a push.
- `notification_inbox.reminder_id` already prevents duplicate in-app notifications.
- Do not store raw endpoint URLs, subscription keys, or verbose provider response bodies in the outbox.
- The outbox processor must re-check subscription ownership and existence before sending.
- A 2xx provider response is recorded as accepted by the push service, not as read by the user.
- A 404/410 response is terminal for that endpoint; transient network/429/5xx errors use bounded retries.
- Use an atomic conditional claim, a per-claim lease token, and lease expiry so overlapping cron runs cannot own the same delivery simultaneously. Every state transition after the network request must match the current token; this fences stale workers after lease reclamation.
- Do not treat a failed send as a failure of the in-app inbox channel.

## Validation status

The migration is committed to the feature branch and has been applied to the `hdp-development` D1 database bound to `hdp-mvp-preview` only. The table, `lease_token` column, and both indexes were verified; `push_deliveries` contains zero rows. No production database was changed. An isolated disposable D1 database was also created, populated only with synthetic records, exercised for claims, lease fencing, cross-user isolation, retry exhaustion, uniqueness and account deletion, then deleted after the tests. Real-device push verification remains outstanding.
