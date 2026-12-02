# H.D.P. Experience 2.0 — Architecture audit

**Status:** baseline assessment; no production code changed by this document.  
**Repository:** `anunezg103/hombre-del-proceso-app`  
**Primary runtime:** Cloudflare Worker `hdp-mvp-preview`  
**Primary persistence:** Cloudflare D1 `hdp-development`

## Executive assessment

The product is viable for continued development. The existing Worker already contains meaningful product capabilities; the next step is consolidation and verification, not a ground-up rewrite.

The current implementation is a server-rendered/served web application with substantial HTML, CSS, client-side JavaScript, API routing, persistence logic and scheduled work concentrated in `worker.js`. This reduces initial deployment complexity but increases regression risk and makes independent testing difficult as the product grows.

## Existing capability inventory

The current Worker source contains routes and/or scheduled logic for:

- Account registration, authentication, sessions, account export and account deletion.
- Habits and habit completions.
- Goals, milestones and goal actions.
- Routines and routine completions.
- Daily missions and challenges.
- XP/progression, achievements and reward redemption.
- Journal, recovery events and weekly/monthly reviews.
- Habit progression reviews and strategy reviews.
- Early-warning alerts and smart follow-ups.
- Reminders, in-app notification inbox and push subscription management.
- Scheduled processing for due reminders and behavior-follow-up workflows.

This inventory is based on source-code inspection. It is **not** proof that every user flow works correctly in a real browser or device.

## Architecture observations

### Strengths

- Cloudflare Workers and D1 provide a compact, low-operations deployment model.
- The application already has domain concepts for habits, goals, routines, missions, rewards and follow-up.
- API queries generally use parameter binding.
- Authentication includes password hashing, hashed session tokens, secure cookie attributes and attempt throttling.
- Request origin and payload-size checks are present.
- A scheduled Worker entry point exists.

### Risks and constraints

1. **Monolithic source file:** `worker.js` combines presentation, routing, domain rules, persistence and scheduled jobs.
2. **Limited automated coverage:** the existing regression workflow validates syntax and a narrow privacy regression test; it does not exercise complete API journeys.
3. **Push delivery lifecycle:** the scheduled handler currently inserts the in-app notification and changes the reminder from pending to delivered before attempting push delivery. A failed push therefore needs a distinct delivery state/retry mechanism; reminder delivery and push delivery must not be treated as the same event.
4. **Insufficient production-like data:** previous D1 inspection showed the core tables existed but habits, reminders and most activity tables had no representative records. This limits confidence in end-to-end behavior.
5. **Rule-based adaptation:** progression and adaptation logic are rule-based. Do not market this as machine learning or predictive AI until measured evidence supports that claim.
6. **Analytics gap:** product analytics for activation, retention, feature adoption and intervention effectiveness are not yet established as a complete measurement system.
7. **Schema evolution:** schema changes must be additive, migration-tracked and tested against a copy/staging database before production rollout.

## Target architecture (incremental)

Do not perform a big-bang rewrite. Extract and test boundaries in small steps while preserving existing routes and response contracts.

Proposed logical boundaries:

- `src/ui/`: page shell, views, components, styles and client interaction.
- `src/api/`: HTTP routing, request validation and response serialization.
- `src/domain/`: habits, goals, routines, missions, progression, rewards and adaptation rules.
- `src/services/`: reminders, notification delivery, analytics and scheduled orchestration.
- `src/db/`: repositories, schema definitions and migrations.
- `tests/`: unit, API-contract, integration and regression tests.

These are target boundaries, not a claim that these directories already exist. Keep the Worker entry point thin and preserve current deployment configuration.

## Non-negotiable engineering rules

- Never commit credentials, VAPID private keys, session secrets or personal data.
- Never run destructive D1 operations against production as part of tests.
- Keep user-owned records scoped by authenticated user ID.
- Use parameterized SQL and validate all user-controlled inputs.
- Make scheduled processing idempotent.
- Separate reminder state from notification-channel delivery state.
- Record schema migrations and test both fresh installation and upgrade paths.
- Preserve account export and deletion completeness whenever a new user-owned table is added.
- Do not merge or deploy a refactor until regression tests and a staging smoke test pass.

## Immediate verification work

1. Establish an inventory of API routes and their authentication requirements.
2. Add tests for the highest-risk flows: registration/login/session, habit completion, reward redemption, reminder lifecycle, export and account deletion.
3. Add a staging-only integration test strategy using synthetic accounts and synthetic data.
4. Verify scheduled reminder processing under duplicate invocation and partial failure.
5. Verify push delivery separately from in-app notification creation.
6. Capture baseline performance and error rates before UI and architecture changes.
