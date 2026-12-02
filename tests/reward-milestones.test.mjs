import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const worker = await readFile(new URL("../worker.js", import.meta.url), "utf8");
const start = worker.indexOf("let hdpRewardSnapshot=null;");
const end = worker.indexOf("async function renderProgress(){", start);
assert.ok(start >= 0 && end > start, "reward milestone module must exist");
const rewards = worker.slice(start, end).replaceAll('\\\\"', '"');

test("Reward milestones compare server-confirmed state against the prior render", () => {
  assert.match(rewards, /Promise\.all\(\[api\("\/rewards"\),api\("\/progress"\)\]\)/);
  assert.match(rewards, /const previous=hdpRewardSnapshot/);
  assert.match(rewards, /current\.badges\.filter\(name=>previous\.badges\.indexOf\(name\)<0\)/);
  assert.match(rewards, /current\.level>previous\.level/);
  assert.match(rewards, /hdpRewardSnapshot=current/);
});

test("First render establishes a baseline without inventing unlock celebrations", () => {
  assert.match(rewards, /const previous=hdpRewardSnapshot/);
  assert.match(rewards, /const newBadges=previous\?current\.badges\.filter/);
  assert.match(rewards, /if\(levelUp\|\|newBadges\.length\)showRewardMilestone/);
});

test("Only newly unlocked badges receive the unlock animation", () => {
  assert.match(rewards, /const justUnlocked=newBadges\.indexOf\(String\(b\.name\)\)>=0/);
  assert.match(rewards, /justUnlocked\?"achievementUnlock/);
  assert.doesNotMatch(rewards, /hdp-achievement-/);
});

test("Milestone overlay is dismissible, temporary, and respects reduced motion", () => {
  assert.match(rewards, /close\.onclick=\(\)=>overlay\.remove\(\)/);
  assert.match(rewards, /window\.setTimeout\(\(\)=>\{if\(overlay\.isConnected\)overlay\.remove\(\)\},6500\)/);
  assert.match(rewards, /prefers-reduced-motion: reduce/);
  assert.match(rewards, /overlay\.addEventListener\("click"/);
});
