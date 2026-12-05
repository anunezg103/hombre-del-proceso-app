-- H.D.P. Experience 2.0
-- Additive outbox for independent, idempotent Web Push delivery.
-- Apply only to a disposable/staging D1 database after reviewing the target schema.

CREATE TABLE IF NOT EXISTS push_deliveries (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reminder_id TEXT NOT NULL REFERENCES reminders(id) ON DELETE CASCADE,
  subscription_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'sending', 'retry', 'sent', 'failed')),
  attempt_count INTEGER NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  next_attempt_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  lease_until TEXT,
  lease_token TEXT,
  last_status_code INTEGER,
  last_error_category TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  sent_at TEXT,
  UNIQUE (reminder_id, subscription_id)
);

CREATE INDEX IF NOT EXISTS idx_push_deliveries_due
  ON push_deliveries(status, next_attempt_at, lease_until);

CREATE INDEX IF NOT EXISTS idx_push_deliveries_user
  ON push_deliveries(user_id, created_at);
