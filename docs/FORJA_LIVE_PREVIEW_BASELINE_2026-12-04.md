# FORJA — technical baseline of the live preview

Date: 2026-12-04

## Product identity

- Application name: FORJA.
- Editorial source product: HOMBRE DEL PROCESO.
- The application and the book remain distinct products connected through the in-app discovery and preorder links.
- Primary mobile navigation: Hoy, Construcción, Evolución and Bitácora.

## Avatar evolution

- The current experience uses human-stage portrait assets (PNG), not an interactive 3D character.
- Portraits are served through the Worker and cached in D1 chunk tables for durable repeat loads.
- Asset warm-up is scoped to the selected presentation and runs sequentially, avoiding an eight-image parallel download on initial entry.
- Evolution milestones: child before 3 completed missions; teen from 3; adult from 9; athletic stage after 30 total missions and at least 8 fitness missions.
- Progress counters remain monotonic and are measured from the user's avatar-selection baseline.

## Account recovery and notifications

- A signed-in user can generate a one-time recovery code from account controls. The code must be saved outside the app; it is not displayed again.
- Email reset links are conditional on Mailjet credentials and a sender address being configured.
- Web Push requires VAPID public/private keys. In-app notifications and scheduled reminder processing are separate from browser push delivery.

## Data and deployment safety

- The preview Worker keeps its existing D1 binding and scheduled trigger.
- This baseline update does not change database schemas or delete user data.
- Do not copy preview data into production or point the preview Worker at a production database.
- Treat the live Worker source and this branch as the source of truth for further preview changes.

## Manual acceptance checks still required

1. Open the preview on Android and verify the reminder panel loads without a null-element error.
2. Sign in with the existing test account; do not create a duplicate account.
3. Choose one avatar presentation and confirm the selected portrait and next-stage assets load.
4. Complete missions and verify the stage thresholds and progress bar.
5. Generate and safely store a recovery code while signed in.
6. Test install, offline reopen, sign-out/sign-in and account export without deleting the account.
7. Configure VAPID/Mailjet only when their credentials and delivery tests are ready.
