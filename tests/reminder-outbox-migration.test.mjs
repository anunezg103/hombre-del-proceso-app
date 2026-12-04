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
  assert.match(migration, /lease_token TEXT/i);
  assert.match(migration, /last_status_code INTEGER/i);
  assert.match(migration, /idx_push_deliveries_due/i);
});

test("Existing reminder and inbox lifecycle remains present alongside outbox processing", () => {
  assert.match(worker, /status='pending'/);
  assert.match(worker, /UPDATE reminders SET status='delivered'/);
  assert.match(worker, /INSERT OR IGNORE INTO notification_inbox/);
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

test("Retry and permanent provider outcomes release both lease fields", () => {
  assert.match(worker, /SET status=\?,next_attempt_at=\?,lease_until=NULL,lease_token=NULL,last_status_code=\?,last_error_category=\?,updated_at=\?/);
  assert.match(worker, /SET status=\?,next_attempt_at=\?,lease_until=NULL,lease_token=NULL,last_error_category='network_or_crypto'/);
});

test("In-app reminder notification remains independent from Web Push processing", () => {
  assert.match(worker, /INSERT OR IGNORE INTO notification_inbox/);
  assert.match(worker, /UPDATE reminders SET status='delivered'/);
  assert.match(worker, /await processPushDeliveries\(env,nowIso\)/);
});

test("Scheduled reminder materialization is conditional on a successful pending-to-delivered transition", () => {
  const start = worker.indexOf('const due=await env.DB.prepare("SELECT id,user_id,title,message FROM reminders');
  const end = worker.indexOf('await processPushDeliveries(env,nowIso)', start);
  assert.ok(start >= 0 && end > start, "scheduled reminder block must exist");
  const block = worker.slice(start, end);
  const transition = block.indexOf('UPDATE reminders SET status=\'delivered\'');
  const inbox = block.indexOf('INSERT OR IGNORE INTO notification_inbox');
  const outbox = block.indexOf('INSERT OR IGNORE INTO push_deliveries');
  assert.ok(transition >= 0 && inbox > transition && outbox > transition);
  assert.match(block, /WHERE id=\? AND user_id=\? AND status='pending'/);
  assert.match(block, /WHERE EXISTS \(SELECT 1 FROM reminders WHERE id=\? AND user_id=\? AND status='delivered'\)/);
});

test("Push delivery metadata follows account export and deletion lifecycle", () => {
  const accountDelete = worker.slice(worker.indexOf('if(p==="/api/account"&&m==="DELETE")'), worker.indexOf('if(p==="/api/export"&&m==="GET")'));
  const accountExport = worker.slice(worker.indexOf('if(p==="/api/export"&&m==="GET")'), worker.indexOf('if(p==="/api/me"&&m==="GET")'));
  assert.match(accountDelete, /"push_deliveries"/);
  assert.match(accountExport, /"push_deliveries"/);
});

test("Push delivery completion is fenced to the active lease token", () => {
  assert.match(worker, /lease_token=\?/);
  assert.match(worker, /d\.lease_token=\?/);
  assert.match(worker, /status='sending' AND lease_token=\?/);
  assert.match(worker, /lease_token=NULL,last_status_code/);
  assert.match(worker, /recorded\.meta\?\.changes/);
});

test("Web Push subscriptions reject arbitrary endpoints and redirect targets", () => {
  assert.match(worker, /function isAllowedPushEndpoint\(value\)/);
  assert.match(worker, /u\.protocol!==\"https:\"/);
  assert.match(worker, /host===\"fcm\.googleapis\.com\"/);
  assert.match(worker, /host===\"web\.push\.apple\.com\"/);
  assert.match(worker, /host\.endsWith\(\"\.push\.services\.mozilla\.com\"\)/);
  assert.match(worker, /host\.endsWith\(\"\.notify\.windows\.com\"\)/);
  assert.match(worker, /!isAllowedPushEndpoint\(sub\.endpoint\)/);
  assert.match(worker, /redirect:\"error\"/);
});

test("Outbox reads and success writes enforce user ownership", () => {
  assert.match(worker, /JOIN reminders r ON r\.id=d\.reminder_id AND r\.user_id=d\.user_id/);
  assert.match(worker, /LEFT JOIN push_subscriptions s ON s\.id=d\.subscription_id AND s\.user_id=d\.user_id/);
  assert.match(worker, /UPDATE push_subscriptions SET last_success_at=\? WHERE id=\? AND user_id=\?/);
});


test("VAPID subject is configurable for the deployed Preview identity", () => {
  assert.match(worker, /sub:env\.VAPID_SUBJECT\|\|/);
  assert.match(worker, /env\.VAPID_PUBLIC_KEY&&env\.VAPID_PRIVATE_PKCS8/);
});
