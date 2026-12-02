import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../migrations/0002_push_delivery_outbox.sql", import.meta.url), "utf8");
const worker = await readFile(new URL("../worker.js", import.meta.url), "utf8");

test("Push outbox is additive and independently tracks each subscription", () => {
  assert.match(migration, /CREATE TABLE IF NOT EXISTS push_deliveries/i);
  assert.match(migration, /UNIQUE\s*\(reminder_id,\s*subscription_id\)/i);
  assert.match(migration, /idempotency_key TEXT NOT NULL UNIQUE/i);
  assert.match(migration, /subscription_id TEXT NOT NULL/i);
  assert.match(migration, /REFERENCES users\(id\) ON DELETE CASCADE/i);
  assert.match(migration, /REFERENCES reminders\(id\) ON DELETE CASCADE/i);
});

test("Outbox has bounded delivery states, retry metadata, and claim lease", () => {
  for (const state of ["pending", "sending", "retry", "sent", "failed"]) {
    assert.ok(migration.includes(`'${state}'`), `Missing delivery state: ${state}`);
  }
  assert.match(migration, /attempt_count INTEGER NOT NULL DEFAULT 0/i);
  assert.match(migration, /next_attempt_at TEXT NOT NULL/i);
  assert.match(migration, /lease_until TEXT/i);
  assert.match(migration, /last_status_code INTEGER/i);
  assert.match(migration, /idx_push_deliveries_due/i);
});

test("Existing reminder and inbox lifecycle is preserved until outbox processor is implemented", () => {
  assert.match(worker, /status='pending'/);
  assert.match(worker, /UPDATE reminders SET status='delivered'/);
  assert.match(worker, /reminder_id TEXT UNIQUE REFERENCES reminders\(id\)/);
});
