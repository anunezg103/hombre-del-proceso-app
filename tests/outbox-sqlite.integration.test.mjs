import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

const migration = await readFile(
  new URL("../migrations/0002_push_delivery_outbox.sql", import.meta.url),
  "utf8"
);

function fixture() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY);
    CREATE TABLE reminders (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL CHECK (status IN ('pending', 'delivered', 'cancelled'))
    );
    CREATE TABLE push_subscriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      endpoint TEXT NOT NULL UNIQUE
    );
  `);
  db.exec(migration);
  db.prepare("INSERT INTO users(id) VALUES (?)").run("user-a");
  db.prepare("INSERT INTO users(id) VALUES (?)").run("user-b");
  db.prepare("INSERT INTO reminders(id,user_id,status) VALUES (?,?,?)").run(
    "reminder-a", "user-a", "delivered"
  );
  db.prepare("INSERT INTO reminders(id,user_id,status) VALUES (?,?,?)").run(
    "reminder-b", "user-b", "delivered"
  );
  db.prepare("INSERT INTO push_subscriptions(id,user_id,endpoint) VALUES (?,?,?)").run(
    "sub-a", "user-a", "https://push.example/a"
  );
  return db;
}

test("Real migration executes and enforces one delivery per reminder/subscription", () => {
  const db = fixture();
  const insert = db.prepare(`
    INSERT INTO push_deliveries
      (id,user_id,reminder_id,subscription_id,idempotency_key)
    VALUES (?,?,?,?,?)
  `);
  insert.run("d1", "user-a", "reminder-a", "sub-a", "reminder-a:sub-a");
  assert.throws(
    () => insert.run("d2", "user-a", "reminder-a", "sub-a", "another-key"),
    /UNIQUE constraint failed/
  );
  // Subscription IDs intentionally have no FK: endpoint cleanup must retain history.
  insert.run("d3", "user-a", "reminder-a", "sub-x", "reminder-a:sub-x");
  assert.equal(
    db.prepare("SELECT COUNT(*) AS n FROM push_deliveries WHERE id IN ('d1','d3')").get().n,
    2
  );
  db.close();
});

test("Conditional lease claim allows only one winner for the same due delivery", () => {
  const db = fixture();
  db.prepare(`
    INSERT INTO push_deliveries
      (id,user_id,reminder_id,subscription_id,idempotency_key,status,next_attempt_at)
    VALUES ('d1','user-a','reminder-a','sub-a','reminder-a:sub-a','pending','2026-01-01T00:00:00.000Z')
  `).run();

  const claim = db.prepare(`
    UPDATE push_deliveries
    SET status='sending', attempt_count=attempt_count+1,
        lease_token=?, lease_until=?, updated_at=?
    WHERE id=?
      AND (
        (status IN ('pending','retry') AND next_attempt_at<=?)
        OR (status='sending' AND lease_until<=?)
      )
      AND attempt_count<5
  `);
  const now = "2026-12-01T12:00:00.000Z";
  const lease = "2026-12-01T12:10:00.000Z";
  const first = claim.run("claim-token-1", lease, now, "d1", now, now);
  const second = claim.run("claim-token-2", lease, now, "d1", now, now);

  assert.equal(Number(first.changes), 1);
  assert.equal(Number(second.changes), 0);
  assert.equal(db.prepare("SELECT attempt_count FROM push_deliveries WHERE id='d1'").get().attempt_count, 1);
  db.close();
});

test("Expired lease can be reclaimed, but an active lease cannot", () => {
  const db = fixture();
  db.prepare(`
    INSERT INTO push_deliveries
      (id,user_id,reminder_id,subscription_id,idempotency_key,status,attempt_count,next_attempt_at,lease_until)
    VALUES ('d1','user-a','reminder-a','sub-a','reminder-a:sub-a','sending',1,
      '2026-01-01T00:00:00.000Z','2026-12-01T11:59:00.000Z')
  `).run();

  const now = "2026-12-01T12:00:00.000Z";
  const claim = db.prepare(`
    UPDATE push_deliveries
    SET status='sending', attempt_count=attempt_count+1, lease_token=?, lease_until=?, updated_at=?
    WHERE id=? AND status='sending' AND lease_until<=? AND attempt_count<5
  `);
  assert.equal(Number(claim.run("claim-token-2", "2026-12-01T12:10:00.000Z", now, "d1", now).changes), 1);
  assert.equal(Number(claim.run("claim-token-3", "2026-12-01T12:10:00.000Z", now, "d1", now).changes), 0);
  assert.equal(db.prepare("SELECT attempt_count FROM push_deliveries WHERE id='d1'").get().attempt_count, 2);
  db.close();
});

test("Attempt limit prevents a sixth claim and exhausted stale leases become terminal", () => {
  const db = fixture();
  db.prepare(`
    INSERT INTO push_deliveries
      (id,user_id,reminder_id,subscription_id,idempotency_key,status,attempt_count,next_attempt_at,lease_until)
    VALUES ('d1','user-a','reminder-a','sub-a','reminder-a:sub-a','sending',5,
      '2026-01-01T00:00:00.000Z','2026-12-01T11:59:00.000Z')
  `).run();

  const now = "2026-12-01T12:00:00.000Z";
  const claim = db.prepare(`
    UPDATE push_deliveries SET status='sending',attempt_count=attempt_count+1
    WHERE id='d1' AND status='sending' AND lease_until<=? AND attempt_count<5
  `);
  assert.equal(Number(claim.run(now).changes), 0);
  const exhaust = db.prepare(`
    UPDATE push_deliveries SET status='failed',lease_until=NULL,lease_token=NULL,
      last_error_category='attempt_limit',updated_at=?
    WHERE status='sending' AND lease_until<=? AND attempt_count>=5
  `);
  assert.equal(Number(exhaust.run(now, now).changes), 1);
  assert.equal(db.prepare("SELECT status FROM push_deliveries WHERE id='d1'").get().status, "failed");
  db.close();
});

test("A stale sender cannot finalize a delivery after its lease was reclaimed", () => {
  const db = fixture();
  db.prepare(`
    INSERT INTO push_deliveries
      (id,user_id,reminder_id,subscription_id,idempotency_key,status,next_attempt_at)
    VALUES ('d-fence','user-a','reminder-a','sub-a','reminder-a:sub-a','pending','2026-01-01T00:00:00.000Z')
  `).run();

  const claim = db.prepare(`
    UPDATE push_deliveries
    SET status='sending',attempt_count=attempt_count+1,lease_token=?,lease_until=?
    WHERE id=? AND (
      (status IN ('pending','retry') AND next_attempt_at<=?)
      OR (status='sending' AND lease_until<=?)
    ) AND attempt_count<5
  `);
  const now = "2026-12-01T12:00:00.000Z";
  assert.equal(Number(claim.run("old-worker", "2026-12-01T12:01:00.000Z", "d-fence", now, now).changes), 1);
  db.prepare("UPDATE push_deliveries SET lease_until=? WHERE id=?").run("2026-12-01T11:59:00.000Z", "d-fence");
  assert.equal(Number(claim.run("new-worker", "2026-12-01T12:10:00.000Z", "d-fence", now, now).changes), 1);

  const finish = db.prepare(`
    UPDATE push_deliveries SET status='sent',lease_until=NULL,lease_token=NULL
    WHERE id=? AND status='sending' AND lease_token=?
  `);
  assert.equal(Number(finish.run("d-fence", "old-worker").changes), 0);
  assert.equal(Number(finish.run("d-fence", "new-worker").changes), 1);
  assert.equal(db.prepare("SELECT status FROM push_deliveries WHERE id='d-fence'").get().status, "sent");
  db.close();
});
test("Ownership join does not expose another user's reminder or subscription", () => {
  const db = fixture();
  db.prepare(`
    INSERT INTO push_deliveries
      (id,user_id,reminder_id,subscription_id,idempotency_key)
    VALUES ('d-cross','user-a','reminder-b','sub-a','cross-user-key')
  `).run();

  const result = db.prepare(`
    SELECT d.id
    FROM push_deliveries d
    JOIN reminders r ON r.id=d.reminder_id AND r.user_id=d.user_id
    LEFT JOIN push_subscriptions s ON s.id=d.subscription_id AND s.user_id=d.user_id
    WHERE d.id=?
  `).get("d-cross");
  assert.equal(result, undefined);
  db.close();
});

test("Deleting a user cascades outbox rows and reminder-owned records", () => {
  const db = fixture();
  db.prepare(`
    INSERT INTO push_deliveries
      (id,user_id,reminder_id,subscription_id,idempotency_key)
    VALUES ('d1','user-a','reminder-a','sub-a','reminder-a:sub-a')
  `).run();
  db.prepare("DELETE FROM users WHERE id=?").run("user-a");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM push_deliveries").get().n, 0);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM reminders WHERE user_id='user-a'").get().n, 0);
  db.close();
});
