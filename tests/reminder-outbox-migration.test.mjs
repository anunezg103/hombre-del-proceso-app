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

test("Reminder push delivery uses an independent outbox with idempotent per-subscription rows", () => {
  assert.match(worker, /INSERT OR IGNORE INTO push_deliveries/);
  assert.match(worker, /r\.id\+":"\+sub\.id/);
  assert.match(worker, /async function processPushDeliveries/);
  assert.match(worker, /JOIN reminders r ON r\.id=d\.reminder_id/);
  assert.match(worker, /JOIN push_subscriptions s ON s\.id=d\.subscription_id AND s\.user_id=d\.user_id/);
});

test("Outbox claims are leased and bounded to five attempts", () => {
  assert.match(worker, /lease_until<=\?/);
  assert.match(worker, /attempt_count<5/);
  assert.match(worker, /attempt_count>=5/);
  assert.match(worker, /status='sending'/);
});

test("Push provider responses are classified into success, expired endpoint, retry, and permanent failure", () => {
  assert.match(worker, /status>=200&&status<300/);
  assert.match(worker, /status===404\|\|status===410/);
  assert.match(worker, /status===429\|\|status>=500/);
  assert.match(worker, /'retry':'failed'/);
});

test("In-app reminder notification remains independent from Web Push processing", () => {
  assert.match(worker, /INSERT OR IGNORE INTO notification_inbox/);
  assert.match(worker, /UPDATE reminders SET status='delivered'/);
  assert.match(worker, /await processPushDeliveries\(env,nowIso\)/);
});
