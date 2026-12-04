import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";

const worker = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const migration = await readFile(new URL("../migrations/0003_avatar_profiles.sql", import.meta.url), "utf8");
const baselineMigration = await readFile(new URL("../migrations/0005_avatar_progress_baseline.sql", import.meta.url), "utf8");
const apiStart = worker.indexOf('if(p==="/api/avatar-profile"&&m==="GET"){');
const apiEnd = worker.indexOf('if(p==="/api/recovery-code"', apiStart);
assert.ok(apiStart >= 0 && apiEnd > apiStart, "avatar profile API must exist before the recovery-code route");
const api = worker.slice(apiStart, apiEnd);

test("avatar profile is protected by the authenticated-user guard", () => {
  const route = worker.indexOf('if(p==="/api/avatar-profile"&&m==="GET"){');
  const guard = worker.lastIndexOf("const user=await current(req,env);if(!user)", route);
  assert.ok(guard >= 0 && guard < route);
});

test("profile stores only a selected presentation and monotonic development counters", () => {
  assert.match(migration, /presentation TEXT NOT NULL CHECK \(presentation IN \('male', 'female'\)\)/);
  for (const field of ["max_missions_completed","max_fitness_missions","max_knowledge_missions","max_discipline_missions","max_wellbeing_missions","max_leadership_missions","max_relationship_missions"]) {
    assert.ok(migration.includes(field), `Missing monotonic field ${field}`);
    assert.ok(api.includes(`MAX(${field},?`) || api.includes(`MAX(${field},?)`), `Missing monotonic update for ${field}`);
  }
});

test("life-stage evolution is independent from fitness specialization", () => {
  assert.match(api, /total<3\?"child":total<9\?"teen":total<30\?"adult":fitness>=8\?"athletic":\?"adult"/);
  assert.match(api, /8-fitness/);
  assert.match(api, /total<30/);
  assert.match(api, /30-total/);
  assert.match(api, /baseline_missions_completed/);
  assert.match(api, /Math\.max\(0,n\.total-Number\(profile\.baseline_missions_completed/);
  assert.match(api, /baseline_fitness_missions/);
  assert.match(api, /modelKey:saved\.presentation\+"_"\+lifeStage/);
  assert.match(api, /stageProgress/);
  assert.match(api, /progressLabel:total>=30&&fitness<8/);
});

test("new mission domains are accepted and mapped to distinct development profiles", () => {
  for (const category of ["fitness","knowledge","leadership"]) {
    assert.ok(worker.includes(`"${category}"`), `Missing mission category ${category}`);
  }
  assert.match(api, /category='fitness'/);
  assert.match(api, /category='knowledge'/);
  assert.match(api, /category='leadership'/);
  assert.match(api, /category IN \('health','balance'\)/);
});

test("avatar data is included in account export and deletion", () => {
  const delStart = worker.indexOf('if(p==="/api/account"&&m==="DELETE")');
  const exportStart = worker.indexOf('if(p==="/api/export"&&m==="GET")');
  const meStart = worker.indexOf('if(p==="/api/me"&&m==="GET")');
  assert.ok(worker.slice(delStart, exportStart).includes('"avatar_profiles"'));
  assert.ok(worker.slice(exportStart, meStart).includes('"avatar_profiles"'));
});

test("migration enforces presentation values and cascades with account deletion", () => {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  db.exec("CREATE TABLE users(id TEXT PRIMARY KEY)");
  db.exec(migration);
  db.exec(baselineMigration);
  db.prepare("INSERT INTO users(id) VALUES (?)").run("user-a");
  db.prepare("INSERT INTO users(id) VALUES (?)").run("user-b");
  const insert = db.prepare("INSERT INTO avatar_profiles(user_id,presentation) VALUES (?,?)");
  insert.run("user-a","female");
  assert.throws(() => insert.run("user-b","other"), /CHECK constraint failed/);
  db.prepare("DELETE FROM users WHERE id=?").run("user-a");
  assert.equal(db.prepare("SELECT COUNT(*) n FROM avatar_profiles").get().n,0);
  db.close();
});

test("avatar starts at the selection baseline and never regresses after later progress", () => {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  db.exec("CREATE TABLE users(id TEXT PRIMARY KEY)");
  db.exec(migration);
  db.exec(baselineMigration);
  db.exec("CREATE TABLE daily_missions(id TEXT PRIMARY KEY,user_id TEXT NOT NULL,category TEXT NOT NULL,status TEXT NOT NULL)");
  db.prepare("INSERT INTO users(id) VALUES (?)").run("user-a");
  const addMission = db.prepare("INSERT INTO daily_missions(id,user_id,category,status) VALUES (?,?,?,'completed')");
  addMission.run("old-1","user-a","fitness");
  addMission.run("old-2","user-a","fitness");
  addMission.run("old-3","user-a","knowledge");
  addMission.run("old-4","user-a","discipline");
  db.prepare("INSERT INTO avatar_profiles(user_id,presentation,baseline_missions_completed,baseline_fitness_missions,baseline_knowledge_missions,baseline_discipline_missions) VALUES (?,?,?,?,?,?)").run("user-a","male",4,2,1,1);
  const current = () => db.prepare("SELECT COUNT(*) total,SUM(category='fitness') fitness,SUM(category='knowledge') knowledge,SUM(category='discipline') discipline FROM daily_missions WHERE user_id=? AND status='completed'").get("user-a");
  const update = () => {
    const s=current();
    db.prepare("UPDATE avatar_profiles SET max_missions_completed=MAX(max_missions_completed,?),max_fitness_missions=MAX(max_fitness_missions,?),max_knowledge_missions=MAX(max_knowledge_missions,?),max_discipline_missions=MAX(max_discipline_missions,?) WHERE user_id=?").run(
      Math.max(0,s.total-4),Math.max(0,(s.fitness||0)-2),Math.max(0,(s.knowledge||0)-1),Math.max(0,(s.discipline||0)-1),"user-a"
    );
  };
  update();
  let profile=db.prepare("SELECT * FROM avatar_profiles WHERE user_id=?").get("user-a");
  assert.equal(profile.max_missions_completed,0);
  addMission.run("new-1","user-a","fitness");
  addMission.run("new-2","user-a","knowledge");
  addMission.run("new-3","user-a","discipline");
  update();
  profile=db.prepare("SELECT * FROM avatar_profiles WHERE user_id=?").get("user-a");
  assert.equal(profile.max_missions_completed,3);
  assert.equal(profile.max_fitness_missions,1);
  db.prepare("DELETE FROM daily_missions WHERE id LIKE 'new-%'").run();
  update();
  profile=db.prepare("SELECT * FROM avatar_profiles WHERE user_id=?").get("user-a");
  assert.equal(profile.max_missions_completed,3);
  assert.equal(profile.max_fitness_missions,1);
  db.close();
});

test("fitness, knowledge and leadership mission options are present", () => {
  const pageMatch = worker.match(/^const PAGE = ("(?:\\.|[^"\\])*");/s);
  assert.ok(pageMatch);
  const page = JSON.parse(pageMatch[1]);
  assert.match(page, /value="fitness">Condición física/);
  assert.match(page, /value="knowledge">Aprendizaje y conocimiento/);
  assert.match(page, /value="leadership">Liderazgo y responsabilidad/);
  assert.match(page, /id="personalAvatarCard"/);
  assert.match(page, /id="personalAvatarModel"/);
  assert.match(page, /id="personalAvatarProgressLabel"/);
  assert.match(page, /data-avatar-presentation="male"/);
  assert.match(page, /data-avatar-presentation="female"/);
  assert.match(page, /prefers-reduced-motion:reduce/);
  assert.match(page, /async function renderPersonalAvatar\(\)/);
  assert.match(page, /function warmForjaAvatarAssets\(presentation\)/);
  assert.match(page, /warmForjaAvatarAssets\(d\.presentation\)/);
  assert.match(page, /loadNext\(0\)/);
  assert.doesNotMatch(page, /warmForjaAvatarAssets\(\);/);
  assert.match(page, /await renderPersonalAvatar\(\)/);
  assert.match(page, /id="personalAvatarModel" class="personal-avatar-model" loading="lazy"/);
  assert.match(worker, /const sources=\{/);
  assert.match(worker, /const avatarAssetMatch=p\.match/);
  assert.match(worker, /cacheTtl:31536000/);
});
