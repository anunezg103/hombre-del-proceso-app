# Production readiness checklist

This checklist is the acceptance gate for the HOMBRE DEL PROCESO Worker.

## Privacy and account lifecycle
- [x] Include monthly reviews in the account export.
- [x] Explicitly delete recovery codes during account deletion.
- [x] Add regression tests for both rules.
- [ ] Execute an authenticated export and verify every user-owned table is present.
- [ ] Execute account deletion in a disposable test account and verify no user-owned rows remain.

## Reminders and notifications
- [ ] Create a reminder for a future time and verify it persists after reload.
- [ ] Verify the scheduled Worker runs and creates one inbox notification when the reminder is due.
- [ ] Verify the reminder is delivered only once, including across repeated cron invocations.
- [ ] Verify push subscription, send, unsubscribe, and expired endpoint cleanup on a real HTTPS device.
- [ ] Verify notification permission denial and unsupported browsers have a clear fallback.

## Release controls
- [ ] Run the regression tests.
- [ ] Review the pull request.
- [ ] Deploy to a staging environment first.
- [ ] Smoke-test registration, login, mission, reminder, push, export, and account deletion.
- [ ] Promote to production only after acceptance.
