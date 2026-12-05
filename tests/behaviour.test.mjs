// A diferencia del resto de la suite, estas pruebas EJECUTAN el Worker contra una base SQLite local.
import test from "node:test";
import assert from "node:assert/strict";
import { createEnv, loadWorker, client, scheduled } from "./helpers/local.mjs";

const worker = await loadWorker();
const password = "clave-segura-123";
async function account(env, email, ip = "10.0.0.1") {
  const c = client(worker, env, ip);
  const r = await c("/api/register", { method: "POST", body: { email, password, acceptedTerms: true } });
  assert.equal(r.status, 201);
  return c;
}
async function at(iso, fn) {
  const Real = Date;
  globalThis.Date = class extends Real {
    constructor(...a) { super(...(a.length ? a : [iso])); }
    static now() { return Real.parse(iso); }
  };
  try { return await fn(); } finally { globalThis.Date = Real; }
}

test("registro, sesión, persistencia de misión y cierre de sesión", async () => {
  const { env } = createEnv();
  const c = await account(env, "a@prueba.test");
  assert.equal((await c("/api/daily-mission", { method: "POST", body: { title: "Caminar", category: "fitness" } })).status, 200);
  assert.equal((await c("/api/daily-mission/complete", { method: "POST", body: { completed: true } })).status, 200);
  await c("/api/logout", { method: "POST" });
  assert.equal((await c("/api/me")).status, 401);
  assert.equal((await c("/api/login", { method: "POST", body: { email: "a@prueba.test", password } })).status, 200);
  assert.equal((await c("/api/daily-mission")).data.mission.status, "completed");
});

test("recuperación con código cambia la contraseña una sola vez", async () => {
  const { env } = createEnv();
  const c = await account(env, "r@prueba.test");
  const code = (await c("/api/recovery-code", { method: "POST" })).data.code;
  const body = { email: "r@prueba.test", code, newPassword: "otra-clave-456" };
  assert.equal((await c("/api/account-recovery", { method: "POST", body })).status, 200);
  assert.equal((await c("/api/account-recovery", { method: "POST", body })).status, 400);
  assert.equal((await c("/api/login", { method: "POST", body: { email: body.email, password: body.newPassword } })).status, 200);
});

test("un atacante desde otra IP no bloquea al dueño de la cuenta", async () => {
  const { env } = createEnv();
  await account(env, "v@prueba.test");
  const bad = client(worker, env, "66.6.6.6");
  let last;
  for (let i = 0; i < 12; i++) last = await bad("/api/login", { method: "POST", body: { email: "v@prueba.test", password: "incorrecta-000" } });
  assert.equal(last.status, 429);
  const owner = client(worker, env, "10.0.0.9");
  assert.equal((await owner("/api/login", { method: "POST", body: { email: "v@prueba.test", password } })).status, 200);
});

test("las páginas de configuración están cerradas por defecto", async () => {
  const { env } = createEnv();
  const c = client(worker, env);
  for (const p of ["/vapid-setup", "/diagnostic", "/diagnostic-ui"]) assert.equal((await c(p)).status, 404);
  env.ENABLE_SETUP_PAGES = "1";
  assert.equal((await c("/vapid-setup")).status, 200);
});

test("el XP de hábitos tiene tope diario y rewards coincide con progress", async () => {
  const { env } = createEnv();
  const c = await account(env, "x@prueba.test");
  for (let i = 0; i < 18; i++) await c("/api/habits", { method: "POST", body: { title: "h" + i } });
  for (const h of (await c("/api/habits")).data.habits) await c(`/api/habits/${h.id}/complete`, { method: "POST" });
  assert.equal((await c("/api/progress")).data.xp, 50);
  assert.equal((await c("/api/rewards")).data.xp, 50);
  assert.equal((await c("/api/rewards", { method: "POST", body: { reward_key: "experience" } })).status, 400);
  assert.equal((await c("/api/rewards", { method: "POST", body: { reward_key: "pause" } })).status, 200);
});

test("evolución: perfiles nuevos avanzan más despacio y los anteriores no retroceden", async () => {
  const { env, db } = createEnv();
  const c = await account(env, "e@prueba.test");
  await c("/api/avatar-profile", { method: "POST", body: { presentation: "female" } });
  const id = db.prepare("SELECT id FROM users").get().id;
  const add = db.prepare("INSERT INTO daily_missions(id,user_id,mission_date,title,category,status) VALUES(?,?,?,'m','discipline','completed')");
  for (let i = 1; i <= 5; i++) add.run("m" + i, id, "2026-01-0" + i);
  db.exec("UPDATE avatar_profiles SET created_at='2026-12-20 10:00:00'");
  assert.equal((await c("/api/avatar-profile")).data.lifeStage, "child");
  db.exec("UPDATE avatar_profiles SET created_at='2026-12-04 10:00:00'");
  assert.equal((await c("/api/avatar-profile")).data.lifeStage, "teen");
});

test("exportar y eliminar la cuenta funcionan en una base nueva", async () => {
  const { env, db } = createEnv();
  const c = await account(env, "d@prueba.test");
  assert.equal((await c("/api/export")).status, 200);
  assert.equal((await c("/api/account", { method: "DELETE", body: { confirmation: "ELIMINAR MI CUENTA" } })).status, 200);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM users").get().n, 0);
});

test("tarea programada: consultas constantes, sin duplicados y con recordatorios entregados", async () => {
  const counts = [];
  for (const users of [1, 30]) {
    const { env, db, stats } = createEnv();
    for (let i = 0; i < users; i++) {
      const c = await account(env, `c${i}@prueba.test`, `10.2.${i}.1`);
      for (let j = 0; j < 6; j++) await c("/api/habits", { method: "POST", body: { title: "h" + j } });
    }
    const one = db.prepare("SELECT id FROM users LIMIT 1").get().id;
    db.prepare("INSERT INTO reminders(id,user_id,title,message,category,scheduled_at) VALUES('abc',?,'Leer','Ya','personal','2026-12-05T12:00:00.000Z')").run(one);
    await at("2026-12-05T13:00:00.000Z", async () => {
      stats.queries = 0; await scheduled(worker, env); counts.push(stats.queries);
    });
    await at("2026-12-05T13:05:00.000Z", () => scheduled(worker, env));
    await at("2026-12-05T13:10:00.000Z", () => scheduled(worker, env));
    assert.equal(db.prepare("SELECT COUNT(*) n FROM early_warning_alerts").get().n, users, "una alerta por usuario y día");
    assert.equal(db.prepare("SELECT COUNT(*) n FROM notification_inbox").get().n, users + 1, "sin avisos duplicados");
    assert.equal(db.prepare("SELECT status FROM reminders WHERE id='abc'").get().status, "delivered");
  }
  assert.equal(counts[0], counts[1]);
  assert.ok(counts[1] < 50);
});

test("tarea programada: el seguimiento de hábitos llega una sola vez", async () => {
  const { env, db } = createEnv();
  const c = await account(env, "s@prueba.test");
  await c("/api/habits", { method: "POST", body: { title: "Leer" } });
  for (const m of ["00", "05", "10"]) await at(`2026-12-05T13:${m}:00.000Z`, () => scheduled(worker, env));
  const rows = db.prepare("SELECT message FROM notification_inbox").all();
  assert.equal(rows.length, 1);
  assert.match(rows[0].message, /No necesitas compensar/);
});
