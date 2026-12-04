import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const worker = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const uiStart = worker.indexOf("async function renderRewards(){");
const uiEnd = worker.indexOf("async function renderProgress(){", uiStart);
const getStart = worker.indexOf('if(p==="/api/rewards"&&m==="GET"){');
const postStart = worker.indexOf('if(p==="/api/rewards"&&m==="POST"){', getStart);
const postEnd = worker.indexOf('if(p==="/api/progress"&&m==="GET"){', postStart);
assert.ok(uiStart >= 0 && uiEnd > uiStart, "reward dashboard must exist");
assert.ok(getStart >= 0 && postStart > getStart && postEnd > postStart, "reward API routes must exist");
const ui = worker.slice(uiStart, uiEnd);
const getRoute = worker.slice(getStart, postStart);
const postRoute = worker.slice(postStart, postEnd);

test("reward dashboard renders server-confirmed balance, badges, catalog and level", () => {
  assert.match(ui, /api\(\\?"\/rewards/);
  assert.match(ui, /api\(\\?"\/progress/);
  assert.match(ui, /d\.badges/);
  assert.match(ui, /d\.catalog/);
  assert.match(ui, /rewardBalance/);
});

test("reward balance is calculated from completed actions and user-scoped redemptions", () => {
  assert.match(getRoute, /habit_completions hc WHERE hc\.user_id=\?/);
  assert.match(getRoute, /routine_completions WHERE user_id=\?/);
  assert.match(getRoute, /daily_missions WHERE user_id=\?/);
  assert.match(getRoute, /challenge_completions WHERE user_id=\?/);
  assert.match(getRoute, /reward_redemptions WHERE user_id=\?/);
  assert.match(getRoute, /balance:Math\.max\(0,xp-Number\(spent\.n\|\|0\)\)/);
});

test("reward catalog uses only known keys and server-defined prices", () => {
  assert.match(getRoute, /id:"pause".*cost:100/);
  assert.match(getRoute, /id:"experience".*cost:250/);
  assert.match(getRoute, /id:"special".*cost:500/);
  assert.match(postRoute, /costs=\{pause:100,experience:250,special:500\}/);
  assert.match(postRoute, /if\(!cost\)return json\(\{error:"Recompensa no válida\."\},400\)/);
});

test("redemption is conditional on the authenticated user's available XP", () => {
  assert.match(postRoute, /INSERT INTO reward_redemptions\(id,user_id,reward_key,points\) SELECT/);
  assert.match(postRoute, /WHERE \? <= \(\(/);
  assert.match(postRoute, /WHERE user_id=\?/);
  assert.match(postRoute, /if\(!Number\(result\.meta\?\.changes\|\|0\)\)return json/);
});
