# API route inventory (source scan)

**Baseline:** `main` at `b2c21af5942f7231266b4d080bb4507bec82a470`  
**Source:** `worker.js`  
**Method:** unique literal `/api/...` route strings found in the Worker source. Dynamic parameterized routes and method-level authorization still require manual verification.

This is a discovery inventory, not a complete API contract. Do not assume every listed route supports every HTTP method.

## Routes found

- `/api/account`
- `/api/account-recovery`
- `/api/adaptation`
- `/api/challenge-recommendation`
- `/api/challenges`
- `/api/continuity`
- `/api/daily-mission`
- `/api/daily-mission/complete`
- `/api/early-warning`
- `/api/early-warning/history`
- `/api/early-warning/reviews`
- `/api/evolution`
- `/api/export`
- `/api/first-week`
- `/api/follow-through`
- `/api/goal-health`
- `/api/goals`
- `/api/habits`
- `/api/insights`
- `/api/journal`
- `/api/login`
- `/api/logout`
- `/api/me`
- `/api/monthly-plan`
- `/api/monthly-report`
- `/api/monthly-review`
- `/api/notifications`
- `/api/notifications/read-all`
- `/api/plan-week`
- `/api/preferences`
- `/api/progress`
- `/api/progression`
- `/api/push/public-key`
- `/api/push/status`
- `/api/push/subscribe`
- `/api/push/unsubscribe`
- `/api/recovery`
- `/api/recovery-code`
- `/api/register`
- `/api/reminders`
- `/api/rewards`
- `/api/routines`
- `/api/stats`
- `/api/strategy-learning`
- `/api/today-actions`
- `/api/weekly-review`

## Required follow-up per route

For each route, record:

- Supported HTTP method(s).
- Whether authentication is required.
- Request schema and validation rules.
- Response schema and error codes.
- User-data ownership and authorization check.
- Idempotency behavior for mutations.
- Side effects, scheduled processing and notification behavior.
- Automated unit, contract and integration tests.

## Priority groups

### P0 — identity and privacy
`/api/register`, `/api/login`, `/api/logout`, `/api/me`, `/api/account`, `/api/account-recovery`, `/api/recovery-code`, `/api/export`.

### P0 — user activity and data integrity
`/api/habits`, `/api/goals`, `/api/routines`, `/api/daily-mission`, `/api/challenges`, `/api/rewards`.

### P0 — reminders and delivery
`/api/reminders`, `/api/notifications`, `/api/push/public-key`, `/api/push/status`, `/api/push/subscribe`, `/api/push/unsubscribe`.

### P1 — adaptation and insight
`/api/adaptation`, `/api/challenge-recommendation`, `/api/continuity`, `/api/early-warning`, `/api/evolution`, `/api/follow-through`, `/api/goal-health`, `/api/insights`, `/api/progress`, `/api/progression`, `/api/strategy-learning`, `/api/today-actions`.

### P1 — reviews and planning
`/api/first-week`, `/api/monthly-plan`, `/api/monthly-report`, `/api/monthly-review`, `/api/plan-week`, `/api/preferences`, `/api/recovery`, `/api/stats`, `/api/weekly-review`, `/api/journal`.

## Caveats

- Route strings are extracted from the current source and may include aliases or path prefixes used by the client.
- Dynamic routes such as `/api/reminders/:id` are represented by their collection route where appropriate.
- This inventory does not prove route reachability or successful runtime behavior.
- The next engineering task is to turn this inventory into executable API contract tests.
